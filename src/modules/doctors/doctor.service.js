const mongoose = require("mongoose");

const Doctor = require("./doctor.model");
const DoctorAssignment = require("./doctorAssignment.model");
const User = require("../users/user.model");
const Role = require("../auth/role.model");
const RefreshToken = require("../auth/auth.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor } = require("../../utils/doctorScope");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const {
  assignmentPopulate,
  validateAssignments,
  syncDoctorAssignments,
} = require("./doctorAssignment.service");
const { SEARCHABLE_FIELDS } = require("./doctor.constants");

const DOCTOR_POPULATE = [
  { path: "user", select: "name email role isActive" },
  { path: "assignments", populate: assignmentPopulate },
];

const normalizeEmail = (email) => email.trim().toLowerCase();

const normalizeDoctorName = (name) =>
  typeof name === "string" ? { ar: name, en: name } : name;

const getUserDisplayName = (name) =>
  typeof name === "string" ? name : name.en || name.ar;

const runInTransaction = async (callback) => {
  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      result = await callback(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

const throwEmailConflict = (error) => {
  if (error?.code === 11000 && error?.keyPattern?.email) {
    throw ApiError.conflict("A user with this email already exists");
  }
  throw error;
};

const buildFilter = async (query) => {
  const filter = { isDeleted: false };

  if (query.subject !== undefined || query.stage !== undefined) {
    const assignmentFilter = {};
    if (query.subject !== undefined) assignmentFilter.subject = query.subject;
    if (query.stage !== undefined) assignmentFilter.stage = query.stage;
    filter._id = { $in: await DoctorAssignment.find(assignmentFilter).distinct("doctor") };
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
  const filter = await buildFilter(query);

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
    populate: DOCTOR_POPULATE,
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

  const doctor = await Doctor.findOne(filter).populate(DOCTOR_POPULATE);

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return doctor;
};

const createDoctor = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create doctor profiles");
  }

  const { email, password, assignments, name, ...doctorData } = data;
  const normalizedEmail = normalizeEmail(email);

  try {
    const doctorId = await runInTransaction(async (session) => {
      const existingUser = await User.exists({ email: normalizedEmail }).session(session);
      const doctorRole = await Role.findOne({ name: "doctor" }).session(session);

      if (existingUser) {
        throw ApiError.conflict("A user with this email already exists");
      }
      if (!doctorRole) {
        throw ApiError.internal("The doctor role is not configured");
      }

      await validateAssignments(assignments, { session });

      const user = new User({
        name: getUserDisplayName(name),
        email: normalizedEmail,
        password,
        role: doctorRole._id,
      });
      await user.save({ session });

      const [doctor] = await Doctor.create(
        [
          {
            ...doctorData,
            name: normalizeDoctorName(name),
            user: user._id,
            createdBy: requester.id,
            updatedBy: requester.id,
          },
        ],
        { session }
      );

      await syncDoctorAssignments(doctor._id, assignments, { session });
      return doctor._id;
    });

    return Doctor.findById(doctorId).populate(DOCTOR_POPULATE);
  } catch (error) {
    return throwEmailConflict(error);
  }
};

const updateDoctor = async (id, data, requester) => {
  const filter = { _id: id, isDeleted: false };

  if (isDoctor(requester)) {
    filter.user = requester.id;
  } else if (!isAdmin(requester)) {
    throw ApiError.forbidden("You do not have access to this doctor profile");
  }

  const { assignments, email, name, ...doctorData } = data;
  if (isDoctor(requester) && assignments !== undefined) {
    throw ApiError.forbidden("Only administrators can change doctor assignments");
  }

  try {
    const doctorId = await runInTransaction(async (session) => {
      const doctor = await Doctor.findOne(filter).session(session);

      if (!doctor) {
        throw ApiError.notFound("Doctor not found");
      }

      if (assignments !== undefined) {
        await validateAssignments(assignments, { session });
      }

      if (email !== undefined) {
        if (!doctor.user) {
          throw ApiError.conflict("This doctor profile has no linked user account");
        }

        const normalizedEmail = normalizeEmail(email);
        const existingUser = await User.exists({
          _id: { $ne: doctor.user },
          email: normalizedEmail,
        }).session(session);

        if (existingUser) {
          throw ApiError.conflict("A user with this email already exists");
        }

        await User.updateOne(
          { _id: doctor.user },
          { email: normalizedEmail },
          { runValidators: true, session }
        );
      }

      if (name !== undefined && doctor.user) {
        await User.updateOne(
          { _id: doctor.user },
          { name: getUserDisplayName(name) },
          { runValidators: true, session }
        );
      }

      Object.assign(doctor, doctorData, {
        ...(name !== undefined ? { name: normalizeDoctorName(name) } : {}),
        updatedBy: requester.id,
      });
      await doctor.save({ session });

      if (assignments !== undefined) {
        await syncDoctorAssignments(doctor._id, assignments, { session });
      }

      return doctor._id;
    });

    return Doctor.findById(doctorId).populate(DOCTOR_POPULATE);
  } catch (error) {
    return throwEmailConflict(error);
  }
};

const deleteDoctor = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete doctor profiles");
  }

  return runInTransaction(async (session) => {
    const doctor = await Doctor.findOne({ _id: id, isDeleted: false }).session(session);

    if (!doctor) {
      throw ApiError.notFound("Doctor not found");
    }

    // This also rejects deletion when an assignment is still referenced by
    // lecture or upload content, preventing orphaned ownership records.
    await syncDoctorAssignments(doctor._id, [], { session });
    await Doctor.deleteOne({ _id: doctor._id }).session(session);

    if (doctor.user) {
      await RefreshToken.deleteMany({ user: doctor.user }).session(session);
      await User.deleteOne({ _id: doctor.user }).session(session);
    }

    return doctor;
  });
};

module.exports = { listDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
