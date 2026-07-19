const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor, getOwnDoctorId, getOwnStageIds, getOwnQuizIds } = require("../../utils/doctorScope");
const { serialize } = require("../../utils/serialize");
const { STUDENT_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./student.constants");

const SORTABLE_FIELDS = [
  "id", "userId", "nameAr", "nameEn", "descriptionAr", "descriptionEn", "stageId",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

// Resolves the Student profile linked to an authenticated User, with Stage
// populated the same way register/login/refresh/getMe all present it — the
// one shared lookup every auth entry point uses so a Student's Stage
// context is never re-derived differently in different places. Always
// keyed off the User's own _id (never a client-supplied studentId/stageId),
// and never returns a soft-deleted profile.
const getStudentProfileByUserId = async (userId) => {
  const student = await prisma.student.findFirst({ where: { userId, isDeleted: false }, include: { stage: true } });
  return serialize(student, STUDENT_MANIFEST);
};

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.stage !== undefined) {
    filter.stageId = query.stage;
  }

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive;
  }

  if (query.isVisible !== undefined) {
    filter.isVisible = query.isVisible;
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

// Admin sees every student. A doctor only ever sees students registered in
// one of their own assigned stages (DoctorAssignment -> Stage -> Student) —
// never the full roster, and never via a client-supplied filter. This is a
// pure enrollment relation: a student who has never opened a lecture, taken
// a quiz, or logged back in after registering is still in scope. Any other
// caller (e.g. a student token) gets an empty list rather than
// platform-wide data with no ownership relation.
const listStudents = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const orderBy = buildSortQuery(query.sort, "-createdAt", SORTABLE_FIELDS);
  const filter = buildFilter(query);

  if (isAdmin(requester)) {
    // no additional restriction
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownStageIds = await getOwnStageIds(ownDoctorId);

    if (filter.stageId !== undefined) {
      // A client-requested stage is only honored if it's one of the
      // doctor's own — never used to widen or bypass the scope.
      const requestedInScope = ownStageIds.some((stageId) => stageId === String(filter.stageId));

      if (!requestedInScope) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.stageId = { in: ownStageIds };
    }
  } else {
    return { results: [], meta: buildPaginationMeta(page, limit, 0) };
  }

  const { results, totalResults } = await paginate(prisma.student, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: { stage: true },
  });

  return { results: serialize(results, STUDENT_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getStudentById = async (id, requester) => {
  // Fetched unscoped first so an out-of-scope/unauthorized request never
  // pays for the stage/user population below — those queries only run once
  // the caller is confirmed allowed to see this student.
  const student = await prisma.student.findFirst({ where: { id, isDeleted: false } });

  if (!student) {
    throw ApiError.notFound("Student not found");
  }

  // ownQuizIds !== null means the caller is a scoped doctor: the student's
  // attempts shown below are additionally restricted to that doctor's own
  // quizzes, never the student's full attempt history. This is unrelated to
  // the ownership check above it — ownership is stage-based; attempt
  // visibility within an owned student's profile stays scoped to the
  // doctor's own quizzes.
  let ownQuizIds = null;

  if (isAdmin(requester)) {
    // full access
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownStageIds = await getOwnStageIds(ownDoctorId);
    const inScope = ownStageIds.some((stageId) => stageId === student.stageId);

    if (!inScope) {
      throw ApiError.notFound("Student not found");
    }

    ownQuizIds = await getOwnQuizIds(ownDoctorId);
  } else {
    throw ApiError.notFound("Student not found");
  }

  const populatedStudent = await prisma.student.findUnique({
    where: { id: student.id },
    include: {
      stage: true,
      user: { select: { name: true, email: true, isActive: true, createdAt: true } },
    },
  });

  const attemptFilter = { studentId: student.id, isDeleted: false };

  if (ownQuizIds) {
    attemptFilter.quizId = { in: ownQuizIds };
  }

  const attempts = await prisma.attempt.findMany({
    where: attemptFilter,
    select: {
      id: true,
      quizId: true,
      quiz: { select: { id: true, titleAr: true, titleEn: true } },
      score: true,
      percentage: true,
      passed: true,
      startedAt: true,
      finishedAt: true,
    },
    orderBy: [{ startedAt: "desc" }],
  });

  const attemptManifest = { relations: { quizId: { key: "quiz", manifest: { bilingual: ["title"] } } } };

  return {
    ...serialize(populatedStudent, STUDENT_MANIFEST),
    attempts: serialize(attempts, attemptManifest),
    // No per-student subscription/purchase record exists in this data model
    // (Subscription is a plan catalog, not an enrollment) — left null rather
    // than fabricated. See dashboard.service.js for the same convention.
    subscription: null,
  };
};

const updateStudent = async (id, data, userId) => {
  try {
    const student = await prisma.student.update({
      where: { id, isDeleted: false },
      data: { ...data, updatedBy: userId },
      include: { stage: true },
    });

    return serialize(student, STUDENT_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Student not found");
    }
    throw error;
  }
};

const deleteStudent = async (id, userId) => {
  try {
    const student = await prisma.student.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
      include: { stage: true },
    });

    return serialize(student, STUDENT_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Student not found");
    }
    throw error;
  }
};

const restoreStudent = async (id, userId) => {
  try {
    const student = await prisma.student.update({
      where: { id, isDeleted: true },
      data: { isDeleted: false, deletedAt: null, updatedBy: userId },
      include: { stage: true },
    });

    return serialize(student, STUDENT_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Deleted student not found");
    }
    throw error;
  }
};

module.exports = {
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  restoreStudent,
  getStudentProfileByUserId,
};
