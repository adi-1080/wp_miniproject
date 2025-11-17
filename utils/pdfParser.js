import * as pdfParsePkg from "pdf-parse";

// support different export shapes (named `pdf`, default, or CommonJS export)
const pdfParse = pdfParsePkg.pdf ?? pdfParsePkg.default ?? pdfParsePkg;

/**
 * parsePdfBuffer -> returns string text
 * @param {Buffer} buffer
 */
export const parsePdfBuffer = async (buffer) => {
  try {
  const data = await pdfParse(buffer);
    // data.text contains extracted text
    return data.text || "";
  } catch (err) {
    console.error("PDF parse error:", err);
    return "";
  }
};

// Backwards-compatible small PDFParse-like wrapper so code that expects
// `new PDFParse({ url })` with a `getText()` method will work.
export function PDFParse(options) {
  // support either { url } or a buffer passed directly to getText
  this.options = options || {};

  this.getText = async () => {
    try {
      if (this.options.url) {
        // fetch the URL and parse
        const res = await fetch(this.options.url);
        if (!res.ok) throw new Error(`Failed to fetch PDF: ${res.status}`);
        const arrayBuffer = await res.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
  const data = await pdfParse(buffer);
        return { text: data.text || "" };
      }

      // no URL - return empty text
      return { text: "" };
    } catch (err) {
      console.error("PDFParse wrapper error:", err);
      return { text: "" };
    }
  };
}