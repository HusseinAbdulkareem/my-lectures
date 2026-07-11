const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const subjectSchema = new mongoose.Schema({
  name: bilingualField(true),
  description: bilingualField(false),
  stage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Stage",
    required: true,
  },
});

subjectSchema.plugin(auditPlugin);

module.exports = mongoose.model("Subject", subjectSchema);
