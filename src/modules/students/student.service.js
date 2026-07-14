const Student = require("./student.model");
const Attempt = require("../attempts/attempt.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor, getOwnDoctorId, getOwnStudentIds, getOwnQuizIds } = require("../../utils/doctorScope");
const { SEARCHABLE_FIELDS } = require("./student.constants");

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

// Admin sees every student. A doctor only ever sees students reachable
// through their own ownership chain (DoctorAssignment -> Lectures -> Quizzes
// -> Attempts -> Student) — never the full roster, and never via a
// client-supplied filter. Any other caller (e.g. a student token) gets an
// empty list rather than platform-wide data with no ownership relation.
const listStudents = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  if (isAdmin(requester)) {
    // no additional restriction
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownStudentIds = await getOwnStudentIds(ownDoctorId);
    filter._id = { $in: ownStudentIds };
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
  // ownQuizIds !== null means the caller is a scoped doctor: the student's
  // attempts shown below are additionally restricted to that doctor's own
  // quizzes, never the student's full attempt history.
  let ownQuizIds = null;

  if (isAdmin(requester)) {
    // full access
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownStudentIds = await getOwnStudentIds(ownDoctorId);
    const inScope = ownStudentIds.some((studentId) => studentId.toString() === String(id));

    if (!inScope) {
      throw ApiError.notFound("Student not found");
    }

    ownQuizIds = await getOwnQuizIds(ownDoctorId);
  } else {
    throw ApiError.notFound("Student not found");
  }

  const student = await Student.findOne({ _id: id, isDeleted: false })
    .populate("stage")
    .populate({ path: "user", select: "name email isActive createdAt" });

  if (!student) {
    throw ApiError.notFound("Student not found");
  }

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

module.exports = { listStudents, getStudentById, updateStudent, deleteStudent, restoreStudent };
