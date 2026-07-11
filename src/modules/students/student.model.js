const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const studentSchema = new mongoose.Schema({
  name: bilingualField(true),
  description: bilingualField(false),
  stage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Stage",
    required: true,
  },
});

studentSchema.plugin(auditPlugin);

module.exports = mongoose.model("Student", studentSchema);
