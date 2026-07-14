const Stage = require("./stage.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { applyPublicVisibility } = require("../../utils/contentAccess");
const { isAdmin } = require("../../utils/doctorScope");
const { SEARCHABLE_FIELDS } = require("./stage.constants");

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
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);
  applyPublicVisibility(filter, requester);

  const { results, totalResults } = await paginate(Stage, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getStageById = async (id, requester) => {
  const filter = applyPublicVisibility({ _id: id, isDeleted: false }, requester);
  const stage = await Stage.findOne(filter);

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return stage;
};

// Stages are platform-wide curriculum structure, not a doctor's own content —
// admin only. Enforced here in addition to the route guard (authorize("admin"))
// so this holds even if a route is ever re-wired to a shared permission.
const createStage = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create stages");
  }

  return Stage.create({ ...data, createdBy: requester.id, updatedBy: requester.id });
};

const updateStage = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update stages");
  }

  const stage = await Stage.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return stage;
};

const deleteStage = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete stages");
  }

  const stage = await Stage.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return stage;
};

module.exports = { listStages, getStageById, createStage, updateStage, deleteStage };
