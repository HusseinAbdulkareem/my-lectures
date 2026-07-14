const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const studentSchema = new mongoose.Schema({
  // The single authenticated User this academic profile belongs to.
  // unique: true enforces the one-User-to-one-Student invariant at the DB level
  // (and doubles as the index on this field).
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  name: bilingualField(true),
  description: bilingualField(false),
  stage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Stage",
    required: true,
  },
});

studentSchema.plugin(auditPlugin);

// Every doctor-scoped and admin-filtered student list/lookup queries by
// stage (see student.service.js, studentScope.js) — without this, that's a
// full collection scan on what is typically the largest collection in the
// system (every student is also a User row).
studentSchema.index({ stage: 1 });

module.exports = mongoose.model("Student", studentSchema);
