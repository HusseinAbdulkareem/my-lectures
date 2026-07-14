const mongoose = require("mongoose");

const Question = require("./question.model");
const Quiz = require("../quizzes/quiz.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnQuizIds } = require("../../utils/doctorScope");
const { isStudent, applyStudentVisibility } = require("../../utils/contentAccess");
const studentScope = require("../../utils/studentScope");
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

// A question's owner is derived by traversing question.quiz -> quiz.lecture
// -> lecture.assignment -> doctor. Returns null when no owner can be derived (quiz missing
// or quiz has no lecture) — callers must treat null as "not owned".
const getQuizOwnerDoctorId = async (quizId) => {
  const quiz = await Quiz.findOne({ _id: quizId, isDeleted: false }).populate({
    path: "lecture",
    populate: { path: "assignment", select: "doctor" },
  });
  return quiz?.lecture?.assignment?.doctor || null;
};

const listQuestions = async (query, requester, { includeAnswerKey }) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownQuizIds = await getOwnQuizIds(ownDoctorId);

    if (filter.quiz !== undefined) {
      const requestedIsOwn = ownQuizIds.some((quizId) => quizId.toString() === filter.quiz.toString());

      if (!requestedIsOwn) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.quiz = { $in: ownQuizIds };
    }
  } else if (isStudent(requester)) {
    const ownQuizIds = await studentScope.getOwnQuizIds(requester);
    const visibleQuizIds = await Quiz.find({
      _id: { $in: ownQuizIds },
      isDeleted: false,
      isActive: true,
      isVisible: true,
      isPublished: true,
    }).distinct("_id");

    if (filter.quiz !== undefined) {
      const requestedIsVisible = visibleQuizIds.some((quizId) => quizId.toString() === filter.quiz.toString());

      if (!requestedIsVisible) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.quiz = { $in: visibleQuizIds };
    }

    applyStudentVisibility(filter, requester);
  }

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

const getQuestionById = async (id, requester, { includeAnswerKey }) => {
  const filter = applyStudentVisibility({ _id: id, isDeleted: false }, requester);
  const question = await Question.findOne(filter);

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownerDoctorId = await getQuizOwnerDoctorId(question.quiz);

    if (!ownerDoctorId || ownerDoctorId.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this question");
    }
  } else if (isStudent(requester)) {
    const ownQuizIds = await studentScope.getOwnQuizIds(requester);
    const inOwnStage = ownQuizIds.some((quizId) => String(quizId) === String(question.quiz));

    const visibleQuiz =
      inOwnStage &&
      (await Quiz.exists({
        _id: question.quiz,
        isDeleted: false,
        isActive: true,
        isVisible: true,
        isPublished: true,
      }));

    if (!visibleQuiz) {
      throw ApiError.notFound("Question not found");
    }
  }

  return includeAnswerKey ? question : sanitizeForStudent(question, false);
};

const createQuestion = async (data, requester) => {
  const quiz = await Quiz.findOne({ _id: data.quiz, isDeleted: false }).populate({
    path: "lecture",
    populate: { path: "assignment", select: "doctor" },
  });

  if (!quiz) {
    throw ApiError.badRequest("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownsQuiz = quiz.lecture?.assignment?.doctor && String(quiz.lecture.assignment.doctor) === String(ownDoctorId);

    if (!ownsQuiz) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }
  }

  const question = await Question.create({ ...data, createdBy: requester.id, updatedBy: requester.id });
  await recalculateQuizTotalMarks(question.quiz);

  return question;
};

const updateQuestion = async (id, data, requester) => {
  const existing = await Question.findOne({ _id: id, isDeleted: false });

  if (!existing) {
    throw ApiError.notFound("Question not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownerDoctorId = await getQuizOwnerDoctorId(existing.quiz);

    if (!ownerDoctorId || ownerDoctorId.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this question");
    }
  }

  const question = await Question.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  await recalculateQuizTotalMarks(question.quiz);

  return question;
};

const deleteQuestion = async (id, requester) => {
  const existing = await Question.findOne({ _id: id, isDeleted: false });

  if (!existing) {
    throw ApiError.notFound("Question not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownerDoctorId = await getQuizOwnerDoctorId(existing.quiz);

    if (!ownerDoctorId || ownerDoctorId.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this question");
    }
  }

  const question = await Question.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  await recalculateQuizTotalMarks(question.quiz);

  return question;
};

module.exports = { listQuestions, getQuestionById, createQuestion, updateQuestion, deleteQuestion };
