const mongoose = require("mongoose");

const User = require("../users/user.model");
const Doctor = require("../doctors/doctor.model");
const Role = require("../auth/role.model");
const RefreshToken = require("../auth/auth.model");
const {
  assignmentPopulate,
  validateAssignments,
  syncDoctorAssignments,
} = require("../doctors/doctorAssignment.service");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin } = require("../../utils/doctorScope");
const { ROLES, ACCOUNT_ROLES, SEARCHABLE_FIELDS } = require("./administrativeAccount.constants");

const DOCTOR_ASSIGNMENT_POPULATE = { path: "assignments", populate: assignmentPopulate };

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

const normalizeEmail = (value) => value.trim().toLowerCase();

const toBilingualName = (name) => (typeof name === "string" ? { ar: name, en: name } : name);

// User.name is a plain String; Doctor.name is bilingual. This module's own
// Joi validation only ever sends a plain string, but the legacy POST
// /doctors route (which accepts a bilingual {ar,en} name for backward
// compatibility) delegates into this same service — so both shapes must be
// handled correctly here, not just the one this module's routes produce.
const getDisplayName = (name) => (typeof name === "string" ? name : name.en || name.ar);

// Shapes one User (+ its Doctor profile/assignments, when the role is
// doctor) into the single "administrative account" DTO the list/detail
// endpoints return. `doctorByUserId` is an optional pre-fetched Map
// (userId -> Doctor) so listAccounts never queries per-row.
const toAccountDTO = (user, doctorByUserId) => {
  const roleName = user.role?.name || user.role;
  const doctor = roleName === ROLES.DOCTOR ? doctorByUserId?.get(String(user._id)) || null : null;

  return {
    id: user._id,
    name: doctor ? doctor.name : user.name,
    email: user.email,
    role: roleName,
    status: user.isActive ? "active" : "inactive",
    isActive: user.isActive,
    createdAt: user.createdAt,
    assignments: doctor ? doctor.assignments || [] : [],
  };
};

const buildFilter = async (query) => {
  const roles = await Role.find({ name: { $in: ACCOUNT_ROLES } });
  const roleByName = new Map(roles.map((role) => [role.name, role]));

  const roleIds = query.role
    ? [roleByName.get(query.role)?._id].filter(Boolean)
    : roles.map((role) => role._id);

  const filter = { role: { $in: roleIds } };

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive;
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

// One list of every admin and doctor account. Only 3 queries total
// regardless of result size: role lookup, the paginated User query, and one
// batched Doctor+assignments lookup for the doctor rows in that page — never
// a per-row query.
const listAccounts = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = await buildFilter(query);

  const { results: users, totalResults } = await paginate(User, {
    filter,
    sort,
    skip,
    limit,
    populate: "role",
  });

  const doctorUserIds = users.filter((user) => user.role?.name === ROLES.DOCTOR).map((user) => user._id);

  const doctors = doctorUserIds.length
    ? await Doctor.find({ user: { $in: doctorUserIds }, isDeleted: false }).populate(DOCTOR_ASSIGNMENT_POPULATE)
    : [];
  const doctorByUserId = new Map(doctors.map((doctor) => [String(doctor.user), doctor]));

  const results = users.map((user) => toAccountDTO(user, doctorByUserId));

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getAccountById = async (id) => {
  const user = await User.findById(id).populate("role");

  if (!user || !ACCOUNT_ROLES.includes(user.role?.name)) {
    throw ApiError.notFound("Administrative account not found");
  }

  let doctorByUserId = null;

  if (user.role.name === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: user._id, isDeleted: false }).populate(DOCTOR_ASSIGNMENT_POPULATE);
    doctorByUserId = doctor ? new Map([[String(user._id), doctor]]) : new Map();
  }

  return toAccountDTO(user, doctorByUserId);
};

// role === "admin"  -> only a User is created (no Doctor, no DoctorAssignment).
// role === "doctor" -> User, Doctor, and DoctorAssignments are created
// atomically via the existing, unmodified DoctorAssignment validation/sync
// logic — either all of it exists or none of it does.
const createAccount = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create administrative accounts");
  }

  const { name, email, password, role, assignments, description, isActive, isVisible } = data;

  if (role === ROLES.DOCTOR && (!assignments || assignments.length === 0)) {
    throw ApiError.badRequest("Assignments are required for doctor accounts");
  }

  const normalizedEmail = normalizeEmail(email);

  try {
    const accountId = await runInTransaction(async (session) => {
      const existingUser = await User.exists({ email: normalizedEmail }).session(session);

      if (existingUser) {
        throw ApiError.conflict("A user with this email already exists");
      }

      const accountRole = await Role.findOne({ name: role }).session(session);

      if (!accountRole) {
        throw ApiError.internal(`The ${role} role is not configured`);
      }

      if (role === ROLES.DOCTOR) {
        await validateAssignments(assignments, { session });
      }

      const [user] = await User.create(
        [{ name: getDisplayName(name), email: normalizedEmail, password, role: accountRole._id }],
        { session }
      );

      if (role === ROLES.DOCTOR) {
        const [doctor] = await Doctor.create(
          [
            {
              user: user._id,
              name: toBilingualName(name),
              ...(description !== undefined ? { description } : {}),
              ...(isActive !== undefined ? { isActive } : {}),
              ...(isVisible !== undefined ? { isVisible } : {}),
              createdBy: requester.id,
              updatedBy: requester.id,
            },
          ],
          { session }
        );

        await syncDoctorAssignments(doctor._id, assignments, { session });
      }

      return user._id;
    });

    return getAccountById(accountId);
  } catch (error) {
    return throwEmailConflict(error);
  }
};

// Role is immutable after creation (enforced below). While the role stays
// doctor, assignments are synced normally through the same unmodified
// DoctorAssignment logic; while it stays admin, an `assignments` field in
// the payload is accepted by validation but never read here — silently
// ignored, not an error.
const updateAccount = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update administrative accounts");
  }

  const { name, email, role, assignments, isActive } = data;

  try {
    const accountId = await runInTransaction(async (session) => {
      const user = await User.findById(id).populate("role").session(session);

      if (!user || !ACCOUNT_ROLES.includes(user.role?.name)) {
        throw ApiError.notFound("Administrative account not found");
      }

      const currentRoleName = user.role.name;

      if (role !== undefined && role !== currentRoleName) {
        throw ApiError.badRequest("Changing an account's role between admin and doctor is not allowed");
      }

      if (email !== undefined) {
        const normalizedEmail = normalizeEmail(email);
        const existingUser = await User.exists({ _id: { $ne: user._id }, email: normalizedEmail }).session(session);

        if (existingUser) {
          throw ApiError.conflict("A user with this email already exists");
        }

        user.email = normalizedEmail;
      }

      if (name !== undefined) {
        user.name = getDisplayName(name);
      }

      if (isActive !== undefined) {
        user.isActive = isActive;
      }

      await user.save({ session });

      if (currentRoleName === ROLES.DOCTOR) {
        const doctor = await Doctor.findOne({ user: user._id, isDeleted: false }).session(session);

        if (!doctor) {
          throw ApiError.conflict("This doctor account has no linked doctor profile");
        }

        if (name !== undefined) {
          doctor.name = toBilingualName(name);
          await doctor.save({ session });
        }

        if (assignments !== undefined) {
          await syncDoctorAssignments(doctor._id, assignments, { session });
        }
      }

      return user._id;
    });

    return getAccountById(accountId);
  } catch (error) {
    return throwEmailConflict(error);
  }
};

// role === "admin"  -> removes only the User.
// role === "doctor" -> keeps the existing doctor-deletion logic unchanged:
// Doctor, its DoctorAssignments (blocked if still referenced by lecture/
// upload content — see syncDoctorAssignments), refresh tokens, then User.
const deleteAccount = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete administrative accounts");
  }

  return runInTransaction(async (session) => {
    const user = await User.findById(id).populate("role").session(session);

    if (!user || !ACCOUNT_ROLES.includes(user.role?.name)) {
      throw ApiError.notFound("Administrative account not found");
    }

    if (user.role.name === ROLES.DOCTOR) {
      const doctor = await Doctor.findOne({ user: user._id, isDeleted: false }).session(session);

      if (doctor) {
        await syncDoctorAssignments(doctor._id, [], { session });
        await Doctor.deleteOne({ _id: doctor._id }).session(session);
      }

      await RefreshToken.deleteMany({ user: user._id }).session(session);
    }

    await User.deleteOne({ _id: user._id }).session(session);
  });
};

module.exports = { listAccounts, getAccountById, createAccount, updateAccount, deleteAccount };
