const mongoose = require("mongoose");

const Question = require("./question.model");
const Quiz = require("../quizzes/quiz.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { SEARCHABLE_FIELDS } = require("./question.constants");

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.quiz !== undefined) {
    filter.quiz = query.quiz;
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

const shuffle = (array) => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// Never let a student-facing response include which answer is correct.
const sanitizeForStudent = (question, randomizeAnswers) => {
  const plain = question.toObject ? question.toObject() : question;

  plain.answers = plain.answers.map((answer) => ({
    _id: answer._id,
    text: answer.text,
    order: answer.order,
  }));

  if (randomizeAnswers) {
    plain.answers = shuffle(plain.answers);
  }

  return plain;
};

const recalculateQuizTotalMarks = async (quizId) => {
  const [result] = await Question.aggregate([
    { $match: { quiz: new mongoose.Types.ObjectId(quizId), isDeleted: false } },
    { $group: { _id: null, total: { $sum: "$marks" } } },
  ]);

  await Quiz.findByIdAndUpdate(quizId, { totalMarks: result ? result.total : 0 });
};

const listQuestions = async (query, { includeAnswerKey }) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Question, { filter, sort, skip, limit });

  let data = results;

  if (!includeAnswerKey) {
    let randomizeAnswers = false;

    if (query.quiz) {
      const quiz = await Quiz.findById(query.quiz).select("randomizeQuestions randomizeAnswers");
      randomizeAnswers = Boolean(quiz && quiz.randomizeAnswers);

      if (quiz && quiz.randomizeQuestions) {
        data = shuffle(data);
      }
    }

    data = data.map((question) => sanitizeForStudent(question, randomizeAnswers));
  }

  return { results: data, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getQuestionById = async (id, { includeAnswerKey }) => {
  const question = await Question.findOne({ _id: id, isDeleted: false });

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  return includeAnswerKey ? question : sanitizeForStudent(question, false);
};

const createQuestion = async (data, userId) => {
  const quiz = await Quiz.findOne({ _id: data.quiz, isDeleted: false });

  if (!quiz) {
    throw ApiError.badRequest("Quiz not found");
  }

  const question = await Question.create({ ...data, createdBy: userId, updatedBy: userId });
  await recalculateQuizTotalMarks(question.quiz);

  return question;
};

const updateQuestion = async (id, data, userId) => {
  const question = await Question.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  await recalculateQuizTotalMarks(question.quiz);

  return question;
};

const deleteQuestion = async (id, userId) => {
  const question = await Question.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  await recalculateQuizTotalMarks(question.quiz);

  return question;
};

module.exports = { listQuestions, getQuestionById, createQuestion, updateQuestion, deleteQuestion };
