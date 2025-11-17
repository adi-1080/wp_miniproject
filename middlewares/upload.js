const multer = require("multer");
const cloudinary = require("../config/cloudinary.js");

// Use memory storage since we'll upload directly to Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // Only accept PDFs
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  }
});

/**
 * Upload a file buffer to Cloudinary
 * @param {Buffer} fileBuffer - File content as buffer
 * @param {String} fileName - Original file name
 * @returns {Promise<String>} - Cloudinary secure URL
 */
const uploadToCloudinary = async (fileBuffer, fileName) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.v2.uploader.upload_stream(
      {
        folder: "resumes",
        resource_type: "auto",
        public_id: `${Date.now()}-${fileName.split(".")[0]}`
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

module.exports = { upload, uploadToCloudinary };
module.exports.default = upload;
