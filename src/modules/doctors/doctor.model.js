const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const doctorSchema = new mongoose.Schema({
  name: bilingualField(true),
  description: bilingualField(false),
  subjects: {
    type: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
      },
    ],
    default: [],
  },
});

doctorSchema.plugin(auditPlugin);

module.exports = mongoose.model("Doctor", doctorSchema);
