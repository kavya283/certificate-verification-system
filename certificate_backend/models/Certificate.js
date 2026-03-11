const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  course: { type: String, required: true },
  organization: { type: String, required: true },
  issueDate: { type: Date, required: true },

  certificateId: {
    type: String,
    required: true,
    unique: true
  },

  status: {
    type: String,
    enum: ["pending", "verified", "rejected"],
    default: "pending",
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
  
});
downloadHistory: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      downloadedAt: { type: Date, default: Date.now }
    }
  ]

module.exports = mongoose.model("Certificate", certificateSchema);
