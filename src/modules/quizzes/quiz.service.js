const Quiz = require("./quiz.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { SEARCHABLE_FIELDS } = require("./quiz.constants");

const POPULATE_FIELDS = ["stage", "subject", "lecture"];
const RELATION_FILTERS = ["stage", "subject", "lecture"];
const FLAG_FILTERS = ["isPublished", "isActive", "isVisible"];

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  RELATION_FILTERS.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  FLAG_FILTERS.forEach((field) => {
    if (query[field] !== undefined) {
      filter[field] = query[field];
    }
  });

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

const listQuizzes = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Quiz, {
    filter,
    sort,
    skip,
    limit,
    populate: POPULATE_FIELDS,
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getQuizById = async (id) => {
  const quiz = await Quiz.findOne({ _id: id, isDeleted: false }).populate(POPULATE_FIELDS);

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  return quiz;
};

const createQuiz = async (data, userId) => {
  return Quiz.create({ ...data, createdBy: userId, updatedBy: userId });
};

const updateQuiz = async (id, data, userId) => {
  const quiz = await Quiz.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  return quiz;
};

const deleteQuiz = async (id, userId) => {
  const quiz = await Quiz.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  return quiz;
};

module.exports = { listQuizzes, getQuizById, createQuiz, updateQuiz, deleteQuiz };
