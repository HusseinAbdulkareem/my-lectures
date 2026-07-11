const mongoose = require("mongoose");

const uploadSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    provider: { type: String, required: true },
    key: { type: String, required: true },
    category: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Upload", uploadSchema);
