const Lecture = require("./lecture.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId } = require("../../utils/doctorScope");
const { applyStudentVisibility } = require("../../utils/contentAccess");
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

const listLectures = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "order");
  const filter = buildFilter(query);

  // Never trust a `doctor` query param from a doctor caller — always derive
  // ownership from the authenticated user, overriding anything requested.
  if (isDoctor(requester)) {
    filter.doctor = await getOwnDoctorId(requester);
  } else {
    applyStudentVisibility(filter, requester, { published: true });
  }

  const { results, totalResults } = await paginate(Lecture, {
    filter,
    sort,
    skip,
    limit,
    populate: POPULATE_FIELDS,
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getLectureById = async (id, requester) => {
  const filter = applyStudentVisibility({ _id: id, isDeleted: false }, requester, { published: true });
  const lecture = await Lecture.findOne(filter).populate(POPULATE_FIELDS);

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (lecture.doctor._id.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  return lecture;
};

const createLecture = async (data, requester) => {
  const payload = { ...data };

  // A doctor can never set/spoof another doctor as the owner of a new lecture.
  if (isDoctor(requester)) {
    payload.doctor = await getOwnDoctorId(requester);
  }

  return Lecture.create({ ...payload, createdBy: requester.id, updatedBy: requester.id });
};

const updateLecture = async (id, data, requester) => {
  const existing = await Lecture.findOne({ _id: id, isDeleted: false });

  if (!existing) {
    throw ApiError.notFound("Lecture not found");
  }

  const payload = { ...data };

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (existing.doctor.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }

    // A doctor can never reassign one of their lectures to another doctor.
    delete payload.doctor;
  }

  const lecture = await Lecture.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...payload, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

const deleteLecture = async (id, requester) => {
  const existing = await Lecture.findOne({ _id: id, isDeleted: false });

  if (!existing) {
    throw ApiError.notFound("Lecture not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);

    if (existing.doctor.toString() !== ownDoctorId.toString()) {
      throw ApiError.forbidden("You do not have access to this lecture");
    }
  }

  const lecture = await Lecture.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!lecture) {
    throw ApiError.notFound("Lecture not found");
  }

  return lecture;
};

module.exports = { listLectures, getLectureById, createLecture, updateLecture, deleteLecture };
