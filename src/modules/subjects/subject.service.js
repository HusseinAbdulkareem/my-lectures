const Subject = require("./subject.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { SEARCHABLE_FIELDS } = require("./subject.constants");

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

const listSubjects = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Subject, {
    filter,
    sort,
    skip,
    limit,
    populate: "stage",
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getSubjectById = async (id) => {
  const subject = await Subject.findOne({ _id: id, isDeleted: false }).populate("stage");

  if (!subject) {
    throw ApiError.notFound("Subject not found");
  }

  return subject;
};

const createSubject = async (data, userId) => {
  return Subject.create({ ...data, createdBy: userId, updatedBy: userId });
};

const updateSubject = async (id, data, userId) => {
  const subject = await Subject.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!subject) {
    throw ApiError.notFound("Subject not found");
  }

  return subject;
};

const deleteSubject = async (id, userId) => {
  const subject = await Subject.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!subject) {
    throw ApiError.notFound("Subject not found");
  }

  return subject;
};

module.exports = { listSubjects, getSubjectById, createSubject, updateSubject, deleteSubject };
