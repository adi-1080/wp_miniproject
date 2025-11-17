const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // mongoose 7 uses defaults
    });
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connect err:", err);
    process.exit(1);
  }
};

module.exports = { connectDB };
