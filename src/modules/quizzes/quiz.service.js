const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnLectureIds } = require("../../utils/doctorScope");
const { assignmentInclude } = require("../doctors/doctorAssignment.service");
const { isStudent, applyStudentVisibility } = require("../../utils/contentAccess");
const studentScope = require("../../utils/studentScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { QUIZ_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./quiz.constants");

const QUIZ_INCLUDE = { lecture: { include: { assignment: { include: assignmentInclude } } } };
const FLAG_FILTERS = ["isPublished", "isActive", "isVisible"];
const SORTABLE_FIELDS = [
  "id", "titleAr", "titleEn", "descriptionAr", "descriptionEn", "lectureId",
  "duration", "passingScore", "totalMarks", "maxAttempts", "order", "startDate", "endDate", "isPublished",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

// A student's `stage`/`lecture` query params are never honored — their own
// enrolled stage always wins. subject/doctor may still narrow within it.
const buildFilter = async (query, requester) => {
  const filter = { isDeleted: false };

  if (isStudent(requester)) {
    const assignmentFilter = {};
    if (query.subject !== undefined) assignmentFilter.subjectId = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctorId = query.doctor;
    filter.lectureId = { in: await studentScope.getOwnLectureIds(requester, assignmentFilter) };
  } else if (query.lecture !== undefined) {
    filter.lectureId = query.lecture;
  } else if (query.stage !== undefined || query.subject !== undefined || query.doctor !== undefined) {
    const assignmentFilter = {};
    if (query.stage !== undefined) assignmentFilter.stageId = query.stage;
    if (query.subject !== undefined) assignmentFilter.subjectId = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctorId = query.doctor;
    const assignments = await prisma.doctorAssignment.findMany({ where: assignmentFilter, select: { id: true } });
    const assignmentIds = assignments.map((assignment) => assignment.id);
    const lectures = await prisma.lecture.findMany({
      where: { assignmentId: { in: assignmentIds }, isDeleted: false },
      select: { id: true },
    });
    filter.lectureId = { in: lectures.map((lecture) => lecture.id) };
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
const ownsQuiz = (quiz, ownDoctorId) => Boolean(quiz.lecture?.assignment?.doctor && quiz.lecture.assignment.doctor.id === ownDoctorId);

const listQuizzes = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const orderBy = buildSortQuery(query.sort, "order", SORTABLE_FIELDS);
  const filter = await buildFilter(query, requester);

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownLectureIds = await getOwnLectureIds(ownDoctorId);

    if (filter.lectureId !== undefined) {
      const requestedLectureIds = filter.lectureId?.in || [filter.lectureId];
      const allowedLectureIds = ownLectureIds.filter((ownId) => requestedLectureIds.includes(ownId));

      if (!allowedLectureIds.length) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }

      filter.lectureId = { in: allowedLectureIds };
    } else {
      filter.lectureId = { in: ownLectureIds };
    }
  } else {
    applyStudentVisibility(filter, requester, { published: true });
  }

  const { results, totalResults } = await paginate(prisma.quiz, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: QUIZ_INCLUDE,
  });

  return { results: serialize(results, QUIZ_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getQuizById = async (id, requester) => {
  const filter = applyStudentVisibility({ id, isDeleted: false }, requester, { published: true });
  const quiz = await prisma.quiz.findFirst({ where: filter, include: QUIZ_INCLUDE });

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
    const quizStageId = quiz.lecture?.assignment?.stage?.id;

    if (!quizStageId || quizStageId !== ownStageId) {
      throw ApiError.notFound("Quiz not found");
    }
  }

  return serialize(quiz, QUIZ_MANIFEST);
};

const createQuiz = async (data, requester) => {
  const { doctor, stage, subject, lecture: lectureId, title, description, ...payload } = data;
  const lecture = await prisma.lecture.findFirst({
    where: { id: lectureId, isDeleted: false },
    include: { assignment: { select: { doctorId: true } } },
  });

  if (!lecture || !lecture.assignment) {
    throw ApiError.badRequest("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (lecture.assignment.doctorId !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  const quiz = await prisma.quiz.create({
    data: {
      ...payload,
      lectureId: lecture.id,
      ...toBilingualColumns("title", title),
      ...(description !== undefined ? toBilingualColumns("description", description) : {}),
      createdBy: requester.id,
      updatedBy: requester.id,
    },
    include: QUIZ_INCLUDE,
  });

  return serialize(quiz, QUIZ_MANIFEST);
};

const updateQuiz = async (id, data, requester) => {
  const existing = await prisma.quiz.findFirst({ where: { id, isDeleted: false }, include: QUIZ_INCLUDE });

  if (!existing) {
    throw ApiError.notFound("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!ownsQuiz(existing, ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }

    if (data.lecture !== undefined) {
      const newLecture = await prisma.lecture.findFirst({
        where: { id: data.lecture, isDeleted: false },
        include: { assignment: { select: { doctorId: true } } },
      });

      if (!newLecture?.assignment || newLecture.assignment.doctorId !== ownDoctorId) {
        throw ApiError.forbidden("You do not have access to this lecture");
      }
    }
  }

  const { doctor, stage, subject, lecture: lectureId, title, description, ...payload } = data;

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

  try {
    const quiz = await prisma.quiz.update({
      where: { id, isDeleted: false },
      data: {
        ...payload,
        ...(lectureId !== undefined ? { lectureId } : {}),
        ...(title !== undefined ? toBilingualColumns("title", title) : {}),
        ...(description !== undefined ? toBilingualColumns("description", description) : {}),
        updatedBy: requester.id,
      },
      include: QUIZ_INCLUDE,
    });

    return serialize(quiz, QUIZ_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Quiz not found");
    }
    throw error;
  }
};

const deleteQuiz = async (id, requester) => {
  const existing = await prisma.quiz.findFirst({ where: { id, isDeleted: false }, include: QUIZ_INCLUDE });

  if (!existing) {
    throw ApiError.notFound("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!ownsQuiz(existing, ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }
  }

  try {
    const quiz = await prisma.quiz.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
      include: QUIZ_INCLUDE,
    });

    return serialize(quiz, QUIZ_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Quiz not found");
    }
    throw error;
  }
};

module.exports = { listQuizzes, getQuizById, createQuiz, updateQuiz, deleteQuiz };
