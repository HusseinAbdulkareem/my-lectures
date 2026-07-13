const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    unique: true,
    sparse: true,
  },
  name: bilingualField(true),
  description: bilingualField(false),
});

doctorSchema.plugin(auditPlugin);
doctorSchema.virtual("assignments", {
  ref: "DoctorAssignment",
  localField: "_id",
  foreignField: "doctor",
});
doctorSchema.set("toJSON", { virtuals: true });
doctorSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Doctor", doctorSchema);
