const mongoose = require("mongoose");

const auditPlugin = require("../../utils/auditPlugin");

const attemptAnswerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    selectedAnswer: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    marksAwarded: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema({
  // References the academic Student profile (modules/students), not the User
  // directly. The service layer resolves req.user.id -> the caller's linked
  // Student profile before writing or reading this field.
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quiz",
    required: true,
  },
  attemptNumber: {
    type: Number,
    required: true,
  },
  answers: {
    type: [attemptAnswerSchema],
    default: [],
  },
  score: {
    type: Number,
    default: 0,
  },
  percentage: {
    type: Number,
    default: 0,
  },
  passed: {
    type: Boolean,
    default: false,
  },
  startedAt: {
    type: Date,
    required: true,
  },
  finishedAt: {
    type: Date,
    default: null,
  },
  duration: {
    type: Number, // seconds
    default: null,
  },
});

attemptSchema.plugin(auditPlugin);

// Enforces no-duplicate-attempt-numbers at the database level — the atomic
// backstop that closes the startAttempt race condition (see
// attempt.service.js). Its {student, quiz} prefix also serves every query
// the old non-unique {student, quiz} index did, so that one was removed.
attemptSchema.index({ student: 1, quiz: 1, attemptNumber: 1 }, { unique: true });
attemptSchema.index({ quiz: 1 });

module.exports = mongoose.model("Attempt", attemptSchema);
