const Stage = require("./stage.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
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

const listStages = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Stage, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getStageById = async (id) => {
  const stage = await Stage.findOne({ _id: id, isDeleted: false });

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return stage;
};

const createStage = async (data, userId) => {
  return Stage.create({ ...data, createdBy: userId, updatedBy: userId });
};

const updateStage = async (id, data, userId) => {
  const stage = await Stage.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return stage;
};

const deleteStage = async (id, userId) => {
  const stage = await Stage.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!stage) {
    throw ApiError.notFound("Stage not found");
  }

  return stage;
};

module.exports = { listStages, getStageById, createStage, updateStage, deleteStage };
