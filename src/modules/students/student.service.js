const Student = require("./student.model");
const Attempt = require("../attempts/attempt.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor, getOwnDoctorId, getOwnStageIds, getOwnQuizIds } = require("../../utils/doctorScope");
const { SEARCHABLE_FIELDS } = require("./student.constants");

// Resolves the Student profile linked to an authenticated User, with Stage
// populated the same way register/login/refresh/getMe all present it — the
// one shared lookup every auth entry point uses so a Student's Stage
// context is never re-derived differently in different places. Always
// keyed off the User's own _id (never a client-supplied studentId/stageId),
// and never returns a soft-deleted profile.
const getStudentProfileByUserId = async (userId) => Student.findOne({ user: userId, isDeleted: false }).populate("stage");

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.stage !== undefined) {
    filter.stage = query.stage;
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
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  if (isAdmin(requester)) {
    // no additional restriction
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownStageIds = await getOwnStageIds(ownDoctorId);

    if (filter.stage !== undefined) {
      // A client-requested stage is only honored if it's one of the
      // doctor's own — never used to widen or bypass the scope.
      const requestedInScope = ownStageIds.some((stageId) => stageId.toString() === String(filter.stage));

      if (!requestedInScope) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.stage = { $in: ownStageIds };
    }
  } else {
    return { results: [], meta: buildPaginationMeta(page, limit, 0) };
  }

  const { results, totalResults } = await paginate(Student, {
    filter,
    sort,
    skip,
    limit,
    populate: "stage",
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getStudentById = async (id, requester) => {
  // Fetched unpopulated first so an out-of-scope/unauthorized request never
  // pays for the stage/user population below — those queries only run once
  // the caller is confirmed allowed to see this student.
  const student = await Student.findOne({ _id: id, isDeleted: false });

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
    const inScope = ownStageIds.some((stageId) => stageId.toString() === String(student.stage));

    if (!inScope) {
      throw ApiError.notFound("Student not found");
    }

    ownQuizIds = await getOwnQuizIds(ownDoctorId);
  } else {
    throw ApiError.notFound("Student not found");
  }

  await student.populate(["stage", { path: "user", select: "name email isActive createdAt" }]);

  const attemptFilter = { student: student._id, isDeleted: false };

  if (ownQuizIds) {
    attemptFilter.quiz = { $in: ownQuizIds };
  }

  const attempts = await Attempt.find(attemptFilter)
    .select("quiz score percentage passed startedAt finishedAt")
    .populate({ path: "quiz", select: "title" })
    .sort("-startedAt")
    .lean();

  return {
    ...student.toObject(),
    attempts,
    // No per-student subscription/purchase record exists in this data model
    // (Subscription is a plan catalog, not an enrollment) — left null rather
    // than fabricated. See dashboard.service.js for the same convention.
    subscription: null,
  };
};

const updateStudent = async (id, data, userId) => {
  const student = await Student.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!student) {
    throw ApiError.notFound("Student not found");
  }

  return student;
};

const deleteStudent = async (id, userId) => {
  const student = await Student.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!student) {
    throw ApiError.notFound("Student not found");
  }

  return student;
};

const restoreStudent = async (id, userId) => {
  const student = await Student.findOneAndUpdate(
    { _id: id, isDeleted: true },
    { isDeleted: false, deletedAt: null, updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!student) {
    throw ApiError.notFound("Deleted student not found");
  }

  return student;
};

module.exports = {
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  restoreStudent,
  getStudentProfileByUserId,
};
