const { prisma } = require("../../config/prisma");
const { assignmentInclude, validateAssignments, syncDoctorAssignments } = require("../doctors/doctorAssignment.service");
const ApiError = require("../../utils/ApiError");
const { hashPassword } = require("../../utils/password");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin } = require("../../utils/doctorScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { DOCTOR_ASSIGNMENT_MANIFEST } = require("../../utils/serializeManifests");
const { ROLES, ACCOUNT_ROLES, SEARCHABLE_FIELDS } = require("./administrativeAccount.constants");

const DOCTOR_INCLUDE = { assignments: { include: assignmentInclude } };
// This endpoint sorts the underlying User row (name is a plain string here,
// never bilingual — the Doctor's bilingual name is merged in afterward by
// toAccountDTO, purely for display). "name.ar"/"name.en" have no meaning on
// User and are rejected with 400 rather than silently no-op'd.
const SORTABLE_FIELDS = [
  "id", "name", "email", "roleId", "isActive",
  "dashboardSessionVersion", "mobileSessionVersion", "passwordChangedAt", "createdAt", "updatedAt",
];

const throwEmailConflict = (error) => {
  if (error?.code === "P2002" && error?.meta?.target?.includes("email")) {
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
//
// This DTO intentionally uses `id` (not `_id`) — a pre-existing divergence
// from every other endpoint's shape, preserved exactly as-is.
const toAccountDTO = (user, doctorByUserId) => {
  const roleName = user.role?.name || user.role;
  const doctor = roleName === ROLES.DOCTOR ? doctorByUserId?.get(user.id) || null : null;

  return {
    id: user.id,
    name: doctor ? { ar: doctor.nameAr, en: doctor.nameEn } : user.name,
    email: user.email,
    role: roleName,
    status: user.isActive ? "active" : "inactive",
    isActive: user.isActive,
    createdAt: user.createdAt,
    assignments: doctor ? serialize(doctor.assignments || [], DOCTOR_ASSIGNMENT_MANIFEST) : [],
  };
};

const buildFilter = async (query) => {
  const roles = await prisma.role.findMany({ where: { name: { in: ACCOUNT_ROLES } } });
  const roleByName = new Map(roles.map((role) => [role.name, role]));

  const roleIds = query.role ? [roleByName.get(query.role)?.id].filter(Boolean) : roles.map((role) => role.id);

  const filter = { roleId: { in: roleIds } };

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
  const orderBy = buildSortQuery(query.sort, "-createdAt", SORTABLE_FIELDS);
  const filter = await buildFilter(query);

  const { results: users, totalResults } = await paginate(prisma.user, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: { role: true },
  });

  const doctorUserIds = users.filter((user) => user.role?.name === ROLES.DOCTOR).map((user) => user.id);

  const doctors = doctorUserIds.length
    ? await prisma.doctor.findMany({ where: { userId: { in: doctorUserIds }, isDeleted: false }, include: DOCTOR_INCLUDE })
    : [];
  const doctorByUserId = new Map(doctors.map((doctor) => [doctor.userId, doctor]));

  const results = users.map((user) => toAccountDTO(user, doctorByUserId));

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getAccountById = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });

  if (!user || !ACCOUNT_ROLES.includes(user.role?.name)) {
    throw ApiError.notFound("Administrative account not found");
  }

  let doctorByUserId = null;

  if (user.role.name === ROLES.DOCTOR) {
    const doctor = await prisma.doctor.findFirst({ where: { userId: user.id, isDeleted: false }, include: DOCTOR_INCLUDE });
    doctorByUserId = doctor ? new Map([[user.id, doctor]]) : new Map();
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
    const accountId = await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.count({ where: { email: normalizedEmail } });

      if (existingUser > 0) {
        throw ApiError.conflict("A user with this email already exists");
      }

      const accountRole = await tx.role.findUnique({ where: { name: role } });

      if (!accountRole) {
        throw ApiError.internal(`The ${role} role is not configured`);
      }

      if (role === ROLES.DOCTOR) {
        await validateAssignments(assignments, tx);
      }

      const passwordHash = await hashPassword(password);
      const user = await tx.user.create({
        data: { name: getDisplayName(name), email: normalizedEmail, password: passwordHash, roleId: accountRole.id },
      });

      if (role === ROLES.DOCTOR) {
        const doctor = await tx.doctor.create({
          data: {
            userId: user.id,
            ...toBilingualColumns("name", toBilingualName(name)),
            ...(description !== undefined ? toBilingualColumns("description", description) : {}),
            ...(isActive !== undefined ? { isActive } : {}),
            ...(isVisible !== undefined ? { isVisible } : {}),
            createdBy: requester.id,
            updatedBy: requester.id,
          },
        });

        await syncDoctorAssignments(doctor.id, assignments, tx);
      }

      return user.id;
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
    const accountId = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id }, include: { role: true } });

      if (!user || !ACCOUNT_ROLES.includes(user.role?.name)) {
        throw ApiError.notFound("Administrative account not found");
      }

      const currentRoleName = user.role.name;

      if (role !== undefined && role !== currentRoleName) {
        throw ApiError.badRequest("Changing an account's role between admin and doctor is not allowed");
      }

      const userUpdate = {};

      if (email !== undefined) {
        const normalizedEmail = normalizeEmail(email);
        const existingUser = await tx.user.count({ where: { id: { not: user.id }, email: normalizedEmail } });

        if (existingUser > 0) {
          throw ApiError.conflict("A user with this email already exists");
        }

        userUpdate.email = normalizedEmail;
      }

      if (name !== undefined) {
        userUpdate.name = getDisplayName(name);
      }

      if (isActive !== undefined) {
        userUpdate.isActive = isActive;
      }

      if (Object.keys(userUpdate).length > 0) {
        await tx.user.update({ where: { id: user.id }, data: userUpdate });
      }

      if (currentRoleName === ROLES.DOCTOR) {
        const doctor = await tx.doctor.findFirst({ where: { userId: user.id, isDeleted: false } });

        if (!doctor) {
          throw ApiError.conflict("This doctor account has no linked doctor profile");
        }

        if (name !== undefined) {
          await tx.doctor.update({ where: { id: doctor.id }, data: toBilingualColumns("name", toBilingualName(name)) });
        }

        if (assignments !== undefined) {
          await syncDoctorAssignments(doctor.id, assignments, tx);
        }
      }

      return user.id;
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

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id }, include: { role: true } });

    if (!user || !ACCOUNT_ROLES.includes(user.role?.name)) {
      throw ApiError.notFound("Administrative account not found");
    }

    if (user.role.name === ROLES.DOCTOR) {
      const doctor = await tx.doctor.findFirst({ where: { userId: user.id, isDeleted: false } });

      if (doctor) {
        await syncDoctorAssignments(doctor.id, [], tx);
        await tx.doctor.delete({ where: { id: doctor.id } });
      }

      await tx.refreshToken.deleteMany({ where: { userId: user.id } });
    }

    await tx.user.delete({ where: { id: user.id } });
  });
};

module.exports = { listAccounts, getAccountById, createAccount, updateAccount, deleteAccount };
