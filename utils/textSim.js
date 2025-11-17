const stopwords = require("./stopwords.js");
const skillsList = require("../constants/skillsList.js");

/* ---------- helpers ---------- */

const tokenize = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[\r\n]+/g, " ")
    .replace(/[^a-z0-9\s+#.+-]/g, " ") // keep characters like c++ or c#
    .split(/\s+/)
    .filter(Boolean)
    .map(t => t.trim());
};

const removeStopwords = (tokens) => tokens.filter(t => !stopwords.has(t));

const termFreq = (tokens) => {
  const tf = {};
  tokens.forEach(t => tf[t] = (tf[t] || 0) + 1);
  return tf;
};

const buildVocab = (docs) => {
  const vocab = new Map();
  let idx = 0;
  docs.forEach(doc => {
    Object.keys(doc).forEach(term => {
      if (!vocab.has(term)) vocab.set(term, idx++);
    });
  });
  return vocab;
};

const toVector = (tf, vocab) => {
  const vec = new Array(vocab.size).fill(0);
  for (const [term, val] of Object.entries(tf)) {
    const i = vocab.get(term);
    if (i !== undefined) vec[i] = val;
  }
  return vec;
};

const dot = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += (a[i] || 0) * (b[i] || 0);
  return s;
};

const norm = (a) => Math.sqrt(a.reduce((acc, v) => acc + (v||0)*(v||0), 0));

/* ---------- TF-IDF + cosine ---------- */

const computeTfIdfCosine = (textA, textB) => {
  // preprocess
  const tkA = removeStopwords(tokenize(textA));
  const tkB = removeStopwords(tokenize(textB));

  const tfA = termFreq(tkA);
  const tfB = termFreq(tkB);

  // small corpus: two docs; compute IDF
  const docs = [tfA, tfB];
  const vocab = buildVocab(docs);

  const df = {};
  vocab.forEach((idx, term) => {
    df[term] = 0;
    if (tfA[term]) df[term]++;
    if (tfB[term]) df[term]++;
  });

  const idf = {};
  const N = docs.length;
  Object.keys(df).forEach(term => {
    idf[term] = Math.log(1 + (N / (df[term] || 1))); // smoothed idf
  });

  // build tf-idf vectors
  const tfidfA = {};
  const tfidfB = {};
  Object.keys(idf).forEach(term => {
    tfidfA[term] = (tfA[term] || 0) * idf[term];
    tfidfB[term] = (tfB[term] || 0) * idf[term];
  });

  const vecA = toVector(tfidfA, vocab);
  const vecB = toVector(tfidfB, vocab);

  const cosine = (norm(vecA) === 0 || norm(vecB) === 0) ? 0 : dot(vecA, vecB) / (norm(vecA) * norm(vecB));

  return cosine; // value in [0,1]
};

/* ---------- Skill/Keyword matching ---------- */

const extractSkillMatches = (text) => {
  const lower = text.toLowerCase();
  const matches = new Set();
  for (const skill of skillsList) {
    // basic word boundary match and also allow '+' and '#'
    const s = skill.toLowerCase();
    const pattern = new RegExp(`\\b${escapeRegExp(s)}\\b`, "i");
    if (pattern.test(lower)) matches.add(skill);
  }
  return Array.from(matches);
};

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* ---------- Combined scoring ----------
   Combine cosine (content) score and skill match ratio.
   Return final score 0-100.
*/
const combinedScore = (jobText, resumeText) => {
  const cosine = computeTfIdfCosine(jobText, resumeText); // 0..1
  const jobSkills = extractSkillMatches(jobText);
  const resumeSkills = extractSkillMatches(resumeText);

  const matched = resumeSkills.filter(s => jobSkills.includes(s));
  const skillScore = jobSkills.length === 0 ? 0 : (matched.length / jobSkills.length); // 0..1

  // weights - tweakable
  const wCosine = 0.6;
  const wSkill = 0.4;

  const final = (cosine * wCosine) + (skillScore * wSkill);

  return {
    cosine,
    jobSkills,
    resumeSkills,
    matched,
    finalScore: Math.round(final * 100) // 0..100
  };
};

module.exports = { computeTfIdfCosine, extractSkillMatches, combinedScore };
