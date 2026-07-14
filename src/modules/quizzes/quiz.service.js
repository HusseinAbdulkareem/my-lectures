const Quiz = require("./quiz.model");
const Lecture = require("../lectures/lecture.model");
const DoctorAssignment = require("../doctors/doctorAssignment.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnLectureIds } = require("../../utils/doctorScope");
const { isStudent, applyStudentVisibility } = require("../../utils/contentAccess");
const studentScope = require("../../utils/studentScope");
const { SEARCHABLE_FIELDS } = require("./quiz.constants");

const POPULATE_FIELDS = [
  { path: "lecture", populate: { path: "assignment", populate: ["doctor", "stage", "subject"] } },
];
const FLAG_FILTERS = ["isPublished", "isActive", "isVisible"];

// A student's `stage`/`lecture` query params are never honored — their own
// enrolled stage always wins. subject/doctor may still narrow within it.
const buildFilter = async (query, requester) => {
  const filter = { isDeleted: false };

  if (isStudent(requester)) {
    const assignmentFilter = {};
    if (query.subject !== undefined) assignmentFilter.subject = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctor = query.doctor;
    filter.lecture = { $in: await studentScope.getOwnLectureIds(requester, assignmentFilter) };
  } else if (query.lecture !== undefined) {
    filter.lecture = query.lecture;
  } else if (query.stage !== undefined || query.subject !== undefined || query.doctor !== undefined) {
    const assignmentFilter = {};
    if (query.stage !== undefined) assignmentFilter.stage = query.stage;
    if (query.subject !== undefined) assignmentFilter.subject = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctor = query.doctor;
    const assignmentIds = await DoctorAssignment.find(assignmentFilter).distinct("_id");
    filter.lecture = { $in: await Lecture.find({ assignment: { $in: assignmentIds }, isDeleted: false }).distinct("_id") };
  }

  FLAG_FILTERS.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

// A quiz's owner is derived by traversing quiz.lecture -> lecture.assignment -> doctor.
// Quizzes with no lecture set have no derivable owner and are never
// returned to a doctor caller (fail closed).
const ownsQuiz = (quiz, ownDoctorId) =>
  Boolean(
    quiz.lecture?.assignment?.doctor &&
      String(quiz.lecture.assignment.doctor._id || quiz.lecture.assignment.doctor) === String(ownDoctorId)
  );

const listQuizzes = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = await buildFilter(query, requester);

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownLectureIds = await getOwnLectureIds(ownDoctorId);

    if (filter.lecture !== undefined) {
      const requestedLectureIds = filter.lecture?.$in || [filter.lecture];
      const allowedLectureIds = ownLectureIds.filter((ownId) =>
        requestedLectureIds.some((requestedId) => String(requestedId) === String(ownId))
      );

      if (!allowedLectureIds.length) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }

      filter.lecture = { $in: allowedLectureIds };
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
  } else if (isStudent(requester)) {
    const ownStageId = await studentScope.getOwnStageId(requester);
    const quizStageId = quiz.lecture?.assignment?.stage?._id || quiz.lecture?.assignment?.stage;

    if (!quizStageId || String(quizStageId) !== String(ownStageId)) {
      throw ApiError.notFound("Quiz not found");
    }
  }

  return quiz;
};

const createQuiz = async (data, requester) => {
  const { doctor, stage, subject, ...payload } = data;
  const lecture = await Lecture.findOne({ _id: payload.lecture, isDeleted: false }).populate({
    path: "assignment",
    populate: "doctor",
  });

  if (!lecture || !lecture.assignment) {
    throw ApiError.badRequest("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (String(lecture.assignment.doctor._id || lecture.assignment.doctor) !== String(ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  return Quiz.create({ ...payload, createdBy: requester.id, updatedBy: requester.id });
};

const updateQuiz = async (id, data, requester) => {
  const existing = await Quiz.findOne({ _id: id, isDeleted: false }).populate(POPULATE_FIELDS);

  if (!existing) {
    throw ApiError.notFound("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!ownsQuiz(existing, ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }

    if (data.lecture !== undefined) {
      const newLecture = await Lecture.findOne({ _id: data.lecture, isDeleted: false }).populate({
        path: "assignment",
        populate: "doctor",
      });

      if (!newLecture?.assignment || String(newLecture.assignment.doctor._id || newLecture.assignment.doctor) !== String(ownDoctorId)) {
        throw ApiError.forbidden("You do not have access to this lecture");
      }
    }
  }

  const { doctor, stage, subject, ...payload } = data;

  // startDate/endDate may each be omitted (keep existing), explicit null
  // (clear), or a new date. Joi only ever validates this one PATCH payload,
  // so ordering has to be re-checked here against the FINAL merged state —
  // not the raw payload — otherwise clearing just one side, or patching a
  // date against an existing one from a previous request, could silently
  // leave endDate before startDate. Two dates cleared (or only one present)
  // is always valid — there's no ordering to violate.
  const finalStartDate = "startDate" in payload ? payload.startDate : existing.startDate;
  const finalEndDate = "endDate" in payload ? payload.endDate : existing.endDate;

  if (finalStartDate && finalEndDate && finalEndDate < finalStartDate) {
    throw ApiError.badRequest("endDate must be on or after startDate");
  }

  const quiz = await Quiz.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...payload, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  return quiz;
};

const deleteQuiz = async (id, requester) => {
  const existing = await Quiz.findOne({ _id: id, isDeleted: false }).populate(POPULATE_FIELDS);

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
