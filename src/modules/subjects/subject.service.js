const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const { isAdmin } = require("../../utils/doctorScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { SUBJECT_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./subject.constants");

const SORTABLE_FIELDS = [
  "id", "nameAr", "nameEn", "descriptionAr", "descriptionEn", "stageId",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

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

const listSubjects = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const orderBy = buildSortQuery(query.sort, "-createdAt", SORTABLE_FIELDS);
  const filter = buildFilter(query);
  applyStudentVisibility(filter, requester);

  const { results, totalResults } = await paginate(prisma.subject, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: { stage: true },
  });

  return { results: serialize(results, SUBJECT_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getSubjectById = async (id, requester) => {
  const filter = applyStudentVisibility({ id, isDeleted: false }, requester);
  const subject = await prisma.subject.findFirst({ where: filter, include: { stage: true } });

  if (!subject) {
    throw ApiError.notFound("Subject not found");
  }

  return serialize(subject, SUBJECT_MANIFEST);
};

// Subjects are platform-wide curriculum structure, not a doctor's own
// content — admin only. Enforced here in addition to the route guard
// (authorize("admin")) so this holds even if a route is ever re-wired to a
// shared permission.
const createSubject = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create subjects");
  }

  const { name, description, stage, ...rest } = data;
  const subject = await prisma.subject.create({
    data: {
      ...rest,
      stageId: stage,
      ...toBilingualColumns("name", name),
      ...(description !== undefined ? toBilingualColumns("description", description) : {}),
      createdBy: requester.id,
      updatedBy: requester.id,
    },
    include: { stage: true },
  });

  return serialize(subject, SUBJECT_MANIFEST);
};

const updateSubject = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update subjects");
  }

  const { name, description, stage, ...rest } = data;

  try {
    const subject = await prisma.subject.update({
      where: { id, isDeleted: false },
      data: {
        ...rest,
        ...(stage !== undefined ? { stageId: stage } : {}),
        ...(name !== undefined ? toBilingualColumns("name", name) : {}),
        ...(description !== undefined ? toBilingualColumns("description", description) : {}),
        updatedBy: requester.id,
      },
      include: { stage: true },
    });

    return serialize(subject, SUBJECT_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Subject not found");
    }
    throw error;
  }
};

const deleteSubject = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete subjects");
  }

  try {
    const subject = await prisma.subject.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
      include: { stage: true },
    });

    return serialize(subject, SUBJECT_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Subject not found");
    }
    throw error;
  }
};

module.exports = { listSubjects, getSubjectById, createSubject, updateSubject, deleteSubject };
