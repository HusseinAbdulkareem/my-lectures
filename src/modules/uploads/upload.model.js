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
    // Required for teaching uploads (lecture PDFs/videos/images/attachments),
    // absent for system-asset uploads (logo, favicon, splash, notification
    // images, subscription images, etc.) which are not tied to any
    // DoctorAssignment. See upload.service.js for which is which.
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorAssignment",
    },
  },
  { timestamps: true }
);

uploadSchema.index({ assignment: 1 });

module.exports = mongoose.model("Upload", uploadSchema);
