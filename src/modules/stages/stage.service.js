const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { applyPublicVisibility } = require("../../utils/contentAccess");
const { isAdmin } = require("../../utils/doctorScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { STAGE_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./stage.constants");

const SORTABLE_FIELDS = [
  "id", "nameAr", "nameEn", "descriptionAr", "descriptionEn", "order",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive;
  }

  if (query.isVisible !== undefined) {
    filter.isVisible = query.isVisible;
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

const listStages = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const orderBy = buildSortQuery(query.sort, "order", SORTABLE_FIELDS);
  const filter = buildFilter(query);
  applyPublicVisibility(filter, requester);

  const { results, totalResults } = await paginate(prisma.stage, { where: filter, orderBy, skip, take: limit });

  return { results: serialize(results, STAGE_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getStageById = async (id, requester) => {
  const filter = applyPublicVisibility({ id, isDeleted: false }, requester);
  const stage = await prisma.stage.findFirst({ where: filter });

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return serialize(stage, STAGE_MANIFEST);
};

// Stages are platform-wide curriculum structure, not a doctor's own content —
// admin only. Enforced here in addition to the route guard (authorize("admin"))
// so this holds even if a route is ever re-wired to a shared permission.
const createStage = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create stages");
  }

  const { name, description, ...rest } = data;
  const stage = await prisma.stage.create({
    data: {
      ...rest,
      ...toBilingualColumns("name", name),
      ...(description !== undefined ? toBilingualColumns("description", description) : {}),
      createdBy: requester.id,
      updatedBy: requester.id,
    },
  });

  return serialize(stage, STAGE_MANIFEST);
};

const updateStage = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update stages");
  }

  const { name, description, ...rest } = data;

  try {
    const stage = await prisma.stage.update({
      where: { id, isDeleted: false },
      data: {
        ...rest,
        ...(name !== undefined ? toBilingualColumns("name", name) : {}),
        ...(description !== undefined ? toBilingualColumns("description", description) : {}),
        updatedBy: requester.id,
      },
    });

    return serialize(stage, STAGE_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Stage not found");
    }
    throw error;
  }
};

const deleteStage = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete stages");
  }

  try {
    const stage = await prisma.stage.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    });

    return serialize(stage, STAGE_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Stage not found");
    }
    throw error;
  }
};

module.exports = { listStages, getStageById, createStage, updateStage, deleteStage };
