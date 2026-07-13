const mongoose = require("mongoose");

const doctorAssignmentSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    stage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stage",
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
  },
  { timestamps: true }
);

doctorAssignmentSchema.index({ doctor: 1, stage: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model("DoctorAssignment", doctorAssignmentSchema);
