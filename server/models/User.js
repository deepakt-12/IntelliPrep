const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true,
      unique: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      default: "B.Tech CSE, 4th Year"
    },

    cgpa: {
      type: String,
      default: "8.50 / 10"
    },

    experience: {
      type: String,
      default: "1 Internship"
    },

    location: {
      type: String,
      default: "Bangalore, India"
    },

    resumeScore: {
      type: Number,
      default: 0
    },

    resumeAnalysis: {
      type: String,
      default: ""
    },

    hasResume: {
      type: Boolean,
      default: false
    },

    fileName: {
      type: String,
      default: ""
    },

    extractedText: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);