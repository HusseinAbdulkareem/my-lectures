const Quiz = require("./quiz.model");
const Lecture = require("../lectures/lecture.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnLectureIds } = require("../../utils/doctorScope");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const { SEARCHABLE_FIELDS } = require("./quiz.constants");

const POPULATE_FIELDS = ["stage", "subject", "lecture"];
const RELATION_FILTERS = ["stage", "subject", "lecture"];
const FLAG_FILTERS = ["isPublished", "isActive", "isVisible"];

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  RELATION_FILTERS.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  FLAG_FILTERS.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

// A quiz's owner is derived by traversing quiz.lecture -> lecture.doctor.
// Quizzes with no lecture set have no derivable owner and are never
// returned to a doctor caller (fail closed).
const ownsQuiz = (quiz, ownDoctorId) =>
  Boolean(quiz.lecture && quiz.lecture.doctor && quiz.lecture.doctor.toString() === ownDoctorId.toString());

const listQuizzes = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownLectureIds = await getOwnLectureIds(ownDoctorId);

    if (filter.lecture !== undefined) {
      const requestedIsOwn = ownLectureIds.some((lectureId) => lectureId.toString() === filter.lecture.toString());

      if (!requestedIsOwn) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.lecture = { $in: ownLectureIds };
    }
  } else {
    applyStudentVisibility(filter, requester, { published: true });
  }

  const { results, totalResults } = await paginate(Quiz, {
    filter,
    sort,
    skip,
    limit,
    populate: POPULATE_FIELDS,
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getQuizById = async (id, requester) => {
  const filter = applyStudentVisibility({ _id: id, isDeleted: false }, requester, { published: true });
  const quiz = await Quiz.findOne(filter).populate(POPULATE_FIELDS);

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!ownsQuiz(quiz, ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }
  }

  return quiz;
};

const createQuiz = async (data, requester) => {
  if (isDoctor(requester)) {
    if (!data.lecture) {
      throw ApiError.badRequest("A quiz must be linked to one of your lectures");
    }

    const ownDoctorId = await getOwnDoctorId(requester);
    const lecture = await Lecture.findOne({ _id: data.lecture, isDeleted: false });

    if (!lecture || lecture.doctor.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  return Quiz.create({ ...data, createdBy: requester.id, updatedBy: requester.id });
};

const updateQuiz = async (id, data, requester) => {
  const existing = await Quiz.findOne({ _id: id, isDeleted: false }).populate("lecture");

  if (!existing) {
    throw ApiError.notFound("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!ownsQuiz(existing, ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }

    if (data.lecture !== undefined) {
      const newLecture = await Lecture.findOne({ _id: data.lecture, isDeleted: false });

      if (!newLecture || newLecture.doctor.toString() !== ownDoctorId.toString()) {
        throw ApiError.forbidden("You do not have access to this lecture");
      }
    }
  }

  const quiz = await Quiz.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  return quiz;
};

const deleteQuiz = async (id, requester) => {
  const existing = await Quiz.findOne({ _id: id, isDeleted: false }).populate("lecture");

  if (!existing) {
    throw ApiError.notFound("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!ownsQuiz(existing, ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }
  }

  const quiz = await Quiz.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  return quiz;
};

module.exports = { listQuizzes, getQuizById, createQuiz, updateQuiz, deleteQuiz };
