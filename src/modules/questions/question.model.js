const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const { fileMetadataField } = require("../../utils/fileMetadata");
const auditPlugin = require("../../utils/auditPlugin");

const answerSchema = new mongoose.Schema({
  text: bilingualField(true),
  isCorrect: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Number,
    default: 0,
  },
});

const questionSchema = new mongoose.Schema({
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quiz",
    required: true,
  },
  text: bilingualField(true),
  explanation: bilingualField(false),
  marks: {
    type: Number,
    required: true,
    default: 1,
  },
  order: {
    type: Number,
    default: 0,
  },
  image: fileMetadataField(),
  answers: {
    type: [answerSchema],
    default: [],
  },
});

questionSchema.plugin(auditPlugin);

questionSchema.index({ quiz: 1, order: 1 });

module.exports = mongoose.model("Question", questionSchema);
