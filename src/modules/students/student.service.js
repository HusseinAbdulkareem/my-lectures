const Student = require("./student.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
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

const listStudents = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Student, {
    filter,
    sort,
    skip,
    limit,
    populate: "stage",
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getStudentById = async (id) => {
  const student = await Student.findOne({ _id: id, isDeleted: false }).populate("stage");

  if (!student) {
    throw ApiError.notFound("Student not found");
  }

  return student;
};

const createStudent = async (data, userId) => {
  return Student.create({ ...data, createdBy: userId, updatedBy: userId });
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

module.exports = { listStudents, getStudentById, createStudent, updateStudent, deleteStudent };
