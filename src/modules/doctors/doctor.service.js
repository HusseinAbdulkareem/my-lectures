const Doctor = require("./doctor.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { SEARCHABLE_FIELDS } = require("./doctor.constants");

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.subject !== undefined) {
    filter.subjects = query.subject;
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

const listDoctors = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Doctor, {
    filter,
    sort,
    skip,
    limit,
    populate: "subjects",
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getDoctorById = async (id) => {
  const doctor = await Doctor.findOne({ _id: id, isDeleted: false }).populate("subjects");

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

const createDoctor = async (data, userId) => {
  return Doctor.create({ ...data, createdBy: userId, updatedBy: userId });
};

const updateDoctor = async (id, data, userId) => {
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

const deleteDoctor = async (id, userId) => {
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

module.exports = { listDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
