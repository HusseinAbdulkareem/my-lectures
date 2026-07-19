const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnAssignmentIds } = require("../../utils/doctorScope");
const { assignmentInclude, getAssignmentForRequester } = require("../doctors/doctorAssignment.service");
const { isStudent, applyStudentVisibility } = require("../../utils/contentAccess");
const studentScope = require("../../utils/studentScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { LECTURE_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./lecture.constants");

const LECTURE_INCLUDE = { assignment: { include: assignmentInclude } };
const FLAG_FILTERS = ["isFree", "isPremium", "isPublished", "isActive", "isVisible"];
const SORTABLE_FIELDS = [
  "id", "titleAr", "titleEn", "descriptionAr", "descriptionEn", "assignmentId", "order",
  "estimatedDuration", "isFree", "isPremium", "isPublished",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

// A student's `stage` query param (or any assignmentId outside their own
// stage) is never honored — their own enrolled stage always wins. subject/
// doctor may still narrow within that stage.
const buildFilter = async (query, requester) => {
  const filter = { isDeleted: false };

  if (isStudent(requester)) {
    const assignmentFilter = {};
    if (query.subject !== undefined) assignmentFilter.subjectId = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctorId = query.doctor;
    filter.assignmentId = { in: await studentScope.getOwnAssignmentIds(requester, assignmentFilter) };
  } else if (query.assignmentId !== undefined) {
    filter.assignmentId = query.assignmentId;
  } else if (query.stage !== undefined || query.subject !== undefined || query.doctor !== undefined) {
    const assignmentFilter = {};
    if (query.stage !== undefined) assignmentFilter.stageId = query.stage;
    if (query.subject !== undefined) assignmentFilter.subjectId = query.subject;
    if (query.doctor !== undefined) assignmentFilter.doctorId = query.doctor;
    const assignments = await prisma.doctorAssignment.findMany({ where: assignmentFilter, select: { id: true } });
    filter.assignmentId = { in: assignments.map((assignment) => assignment.id) };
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
  const orderBy = buildSortQuery(query.sort, "order", SORTABLE_FIELDS);
  const filter = await buildFilter(query, requester);

  // Never trust a `doctor` query param from a doctor caller — always derive
  // ownership from the authenticated user, overriding anything requested.
  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
    const requestedAssignmentIds = filter.assignmentId?.in || (filter.assignmentId ? [filter.assignmentId] : ownAssignmentIds);
    const allowedAssignmentIds = ownAssignmentIds.filter((ownId) => requestedAssignmentIds.includes(ownId));

    if (!allowedAssignmentIds.length) {
      return { results: [], meta: buildPaginationMeta(page, limit, 0) };
    }

    filter.assignmentId = { in: allowedAssignmentIds };
  } else {
    applyStudentVisibility(filter, requester, { published: true });
  }

  const { results, totalResults } = await paginate(prisma.lecture, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: LECTURE_INCLUDE,
  });

  return { results: serialize(results, LECTURE_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getLectureById = async (id, requester) => {
  const filter = applyStudentVisibility({ id, isDeleted: false }, requester, { published: true });
  const lecture = await prisma.lecture.findFirst({ where: filter, include: LECTURE_INCLUDE });

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!lecture.assignment?.doctor || lecture.assignment.doctor.id !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  } else if (isStudent(requester)) {
    const ownStageId = await studentScope.getOwnStageId(requester);
    const lectureStageId = lecture.assignment?.stage?.id;

    if (!lectureStageId || lectureStageId !== ownStageId) {
      throw ApiError.notFound("Lecture not found");
    }
  }

  return serialize(lecture, LECTURE_MANIFEST);
};

const createLecture = async (data, requester) => {
  const { assignmentId, doctor, stage, subject, title, description, ...payload } = data;
  const assignment = await getAssignmentForRequester(assignmentId, requester);

  const lecture = await prisma.lecture.create({
    data: {
      ...payload,
      assignmentId: assignment._id,
      ...toBilingualColumns("title", title),
      ...(description !== undefined ? toBilingualColumns("description", description) : {}),
      createdBy: requester.id,
      updatedBy: requester.id,
    },
    include: LECTURE_INCLUDE,
  });

  return serialize(lecture, LECTURE_MANIFEST);
};

const updateLecture = async (id, data, requester) => {
  const existing = await prisma.lecture.findFirst({ where: { id, isDeleted: false }, include: LECTURE_INCLUDE });

  if (!existing) {
    throw ApiError.notFound("Lecture not found");
  }

  const { assignmentId, doctor, stage, subject, title, description, ...payload } = data;

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!existing.assignment?.doctor || existing.assignment.doctor.id !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  if (assignmentId !== undefined) {
    payload.assignmentId = (await getAssignmentForRequester(assignmentId, requester))._id;
  }

  try {
    const lecture = await prisma.lecture.update({
      where: { id, isDeleted: false },
      data: {
        ...payload,
        ...(title !== undefined ? toBilingualColumns("title", title) : {}),
        ...(description !== undefined ? toBilingualColumns("description", description) : {}),
        updatedBy: requester.id,
      },
      include: LECTURE_INCLUDE,
    });

    return serialize(lecture, LECTURE_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Lecture not found");
    }
    throw error;
  }
};

const deleteLecture = async (id, requester) => {
  const existing = await prisma.lecture.findFirst({ where: { id, isDeleted: false }, include: LECTURE_INCLUDE });

  if (!existing) {
    throw ApiError.notFound("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (!existing.assignment?.doctor || existing.assignment.doctor.id !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  try {
    const lecture = await prisma.lecture.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
      include: LECTURE_INCLUDE,
    });

    return serialize(lecture, LECTURE_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Lecture not found");
    }
    throw error;
  }
};

module.exports = { listLectures, getLectureById, createLecture, updateLecture, deleteLecture };
