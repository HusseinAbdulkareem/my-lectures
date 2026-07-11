const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const auditPlugin = require("../../utils/auditPlugin");

const quizSchema = new mongoose.Schema({
  title: bilingualField(true),
  description: bilingualField(false),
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
  lecture: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Lecture",
  },
  duration: {
    type: Number, // minutes
    required: true,
  },
  passingScore: {
    type: Number, // percentage, 0-100
    required: true,
  },
  totalMarks: {
    type: Number, // auto-recalculated from the sum of its Questions' marks
    default: 0,
  },
  maxAttempts: {
    type: Number,
    default: 1,
  },
  randomizeQuestions: {
    type: Boolean,
    default: false,
  },
  randomizeAnswers: {
    type: Boolean,
    default: false,
  },
  showResultImmediately: {
    type: Boolean,
    default: true,
  },
  showCorrectAnswers: {
    type: Boolean,
    default: false,
  },
  startDate: {
    type: Date,
  },
  endDate: {
    type: Date,
  },
  order: {
    type: Number,
    default: 0,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
});

quizSchema.plugin(auditPlugin);

quizSchema.index({ stage: 1, subject: 1 });
quizSchema.index({ isDeleted: 1, isPublished: 1 });

module.exports = mongoose.model("Quiz", quizSchema);
