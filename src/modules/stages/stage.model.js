const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const stageSchema = new mongoose.Schema({
  name: bilingualField(true),
  description: bilingualField(false),
  order: {
    type: Number,
    default: 0,
  },
});

stageSchema.plugin(auditPlugin);

module.exports = mongoose.model("Stage", stageSchema);
