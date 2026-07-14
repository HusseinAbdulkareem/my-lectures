const Lecture = require("./lecture.model");
const DoctorAssignment = require("../doctors/doctorAssignment.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnAssignmentIds } = require("../../utils/doctorScope");
const { assignmentPopulate, getAssignmentForRequester } = require("../doctors/doctorAssignment.service");
const { isStudent, applyStudentVisibility } = require("../../utils/contentAccess");
const studentScope = require("../../utils/studentScope");
const { SEARCHABLE_FIELDS } = require("./lecture.constants");

const POPULATE_FIELDS = [{ path: "assignment", populate: assignmentPopulate }];
const FLAG_FILTERS = ["isFree", "isPremium", "isPublished", "isActive", "isVisible"];

// A student's `stage` query param (or any assignmentId outside their own
// stage) is never honored — their own enrolled stage always wins. subject/
// doctor may still narrow within that stage.
const buildFilter = async (query, requester) => {
  const filter = { isDeleted: false };

  if (isStudent(requester)) {
    const assignmentFilter = {};
    if (query.subject !== undefined) assignmentFilter.subject = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctor = query.doctor;
    filter.assignment = { $in: await studentScope.getOwnAssignmentIds(requester, assignmentFilter) };
  } else if (query.assignmentId !== undefined) {
    filter.assignment = query.assignmentId;
  } else if (query.stage !== undefined || query.subject !== undefined || query.doctor !== undefined) {
    const assignmentFilter = {};
    if (query.stage !== undefined) assignmentFilter.stage = query.stage;
    if (query.subject !== undefined) assignmentFilter.subject = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctor = query.doctor;
    filter.assignment = { $in: await DoctorAssignment.find(assignmentFilter).distinct("_id") };
  }

  FLAG_FILTERS.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

const listLectures = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = await buildFilter(query, requester);

  // Never trust a `doctor` query param from a doctor caller — always derive
  // ownership from the authenticated user, overriding anything requested.
  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
    const requestedAssignmentIds = filter.assignment?.$in || (filter.assignment ? [filter.assignment] : ownAssignmentIds);
    const allowedAssignmentIds = ownAssignmentIds.filter((ownId) =>
      requestedAssignmentIds.some((requestedId) => String(requestedId) === String(ownId))
    );

    if (!allowedAssignmentIds.length) {
      return { results: [], meta: buildPaginationMeta(page, limit, 0) };
    }

    filter.assignment = { $in: allowedAssignmentIds };
  } else {
    applyStudentVisibility(filter, requester, { published: true });
  }

  const { results, totalResults } = await paginate(Lecture, {
    filter,
    sort,
    skip,
    limit,
    populate: POPULATE_FIELDS,
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getLectureById = async (id, requester) => {
  const filter = applyStudentVisibility({ _id: id, isDeleted: false }, requester, { published: true });
  const lecture = await Lecture.findOne(filter).populate(POPULATE_FIELDS);

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!lecture.assignment?.doctor || String(lecture.assignment.doctor._id) !== String(ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  } else if (isStudent(requester)) {
    const ownStageId = await studentScope.getOwnStageId(requester);
    const lectureStageId = lecture.assignment?.stage?._id || lecture.assignment?.stage;

    if (!lectureStageId || String(lectureStageId) !== String(ownStageId)) {
      throw ApiError.notFound("Lecture not found");
    }
  }

  return lecture;
};

const createLecture = async (data, requester) => {
  const { assignmentId, doctor, stage, subject, ...payload } = data;
  const assignment = await getAssignmentForRequester(assignmentId, requester);
  return Lecture.create({ ...payload, assignment: assignment._id, createdBy: requester.id, updatedBy: requester.id });
};

const updateLecture = async (id, data, requester) => {
  const existing = await Lecture.findOne({ _id: id, isDeleted: false }).populate(POPULATE_FIELDS);

  if (!existing) {
    throw ApiError.notFound("Lecture not found");
  }

  const { assignmentId, doctor, stage, subject, ...payload } = data;

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!existing.assignment?.doctor || String(existing.assignment.doctor._id) !== String(ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  if (assignmentId !== undefined) {
    payload.assignment = (await getAssignmentForRequester(assignmentId, requester))._id;
  }

  const lecture = await Lecture.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...payload, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

const deleteLecture = async (id, requester) => {
  const existing = await Lecture.findOne({ _id: id, isDeleted: false }).populate(POPULATE_FIELDS);

  if (!existing) {
    throw ApiError.notFound("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!existing.assignment?.doctor || String(existing.assignment.doctor._id) !== String(ownDoctorId)) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  const lecture = await Lecture.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

module.exports = { listLectures, getLectureById, createLecture, updateLecture, deleteLecture };
