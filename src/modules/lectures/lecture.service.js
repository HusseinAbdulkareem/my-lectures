const Lecture = require("./lecture.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { SEARCHABLE_FIELDS } = require("./lecture.constants");

const POPULATE_FIELDS = ["stage", "subject", "doctor"];
const RELATION_FILTERS = ["stage", "subject", "doctor"];
const FLAG_FILTERS = ["isFree", "isPremium", "isPublished", "isActive", "isVisible"];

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

const listLectures = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Lecture, {
    filter,
    sort,
    skip,
    limit,
    populate: POPULATE_FIELDS,
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getLectureById = async (id) => {
  const lecture = await Lecture.findOne({ _id: id, isDeleted: false }).populate(POPULATE_FIELDS);

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

const createLecture = async (data, userId) => {
  return Lecture.create({ ...data, createdBy: userId, updatedBy: userId });
};

const updateLecture = async (id, data, userId) => {
  const lecture = await Lecture.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

const deleteLecture = async (id, userId) => {
  const lecture = await Lecture.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

module.exports = { listLectures, getLectureById, createLecture, updateLecture, deleteLecture };
