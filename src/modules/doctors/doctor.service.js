const Doctor = require("./doctor.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor } = require("../../utils/doctorScope");
const { applyStudentVisibility } = require("../../utils/contentAccess");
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

const listDoctors = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  if (isDoctor(requester)) {
    filter.user = requester.id;
  } else {
    applyStudentVisibility(filter, requester);
  }

  const { results, totalResults } = await paginate(Doctor, {
    filter,
    sort,
    skip,
    limit,
    populate: "subjects",
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getDoctorById = async (id, requester) => {
  const filter = { _id: id, isDeleted: false };

  if (isDoctor(requester)) {
    filter.user = requester.id;
  } else {
    applyStudentVisibility(filter, requester);
  }

  const doctor = await Doctor.findOne(filter).populate("subjects");

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

const createDoctor = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create doctor profiles");
  }

  return Doctor.create({ ...data, createdBy: requester.id, updatedBy: requester.id });
};

const updateDoctor = async (id, data, requester) => {
  const filter = { _id: id, isDeleted: false };

  if (isDoctor(requester)) {
    filter.user = requester.id;
  } else if (!isAdmin(requester)) {
    throw ApiError.forbidden("You do not have access to this doctor profile");
  }

  const doctor = await Doctor.findOneAndUpdate(
    filter,
    { ...data, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

const deleteDoctor = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete doctor profiles");
  }

  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

module.exports = { listDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
