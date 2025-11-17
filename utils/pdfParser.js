const pdf = require("pdf-parse");

/**
 * parsePdfBuffer -> returns string text
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<string>} - Extracted text from PDF
 */
const parsePdfBuffer = async (buffer) => {
  try {
    const data = await pdf(buffer);
    console.log(data.text);
    return data.text || "";
  } catch (err) {
    console.error("PDF parse error:", err);
    return "";
  }
};

module.exports = { parsePdfBuffer };