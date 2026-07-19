const { prisma } = require("../../config/prisma");
const administrativeAccountService = require("../administrativeAccounts/administrativeAccount.service");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor } = require("../../utils/doctorScope");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { DOCTOR_MANIFEST, DOCTOR_ASSIGNMENT_MANIFEST } = require("../../utils/serializeManifests");
const { assignmentInclude, validateAssignments, syncDoctorAssignments } = require("./doctorAssignment.service");
const { SEARCHABLE_FIELDS } = require("./doctor.constants");

const DOCTOR_INCLUDE = {
  user: { select: { name: true, email: true, roleId: true, isActive: true } },
  assignments: { include: assignmentInclude },
};
const SORTABLE_FIELDS = [
  "id", "userId", "nameAr", "nameEn", "descriptionAr", "descriptionEn",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];
const DOCTOR_WITH_ASSIGNMENTS_MANIFEST = {
  ...DOCTOR_MANIFEST,
  nested: { assignments: DOCTOR_ASSIGNMENT_MANIFEST },
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const getUserDisplayName = (name) => (typeof name === "string" ? name : name.en || name.ar);

const throwEmailConflict = (error) => {
  if (error?.code === "P2002" && error?.meta?.target?.includes("email")) {
    throw ApiError.conflict("A user with this email already exists");
  }
  throw error;
};

const buildFilter = async (query) => {
  const filter = { isDeleted: false };

  if (query.subject !== undefined || query.stage !== undefined) {
    const assignmentFilter = {};
    if (query.subject !== undefined) assignmentFilter.subjectId = query.subject;
    if (query.stage !== undefined) assignmentFilter.stageId = query.stage;

    const assignments = await prisma.doctorAssignment.findMany({
      where: assignmentFilter,
      select: { doctorId: true },
      distinct: ["doctorId"],
    });
    filter.id = { in: assignments.map((assignment) => assignment.doctorId) };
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
  const orderBy = buildSortQuery(query.sort, "-createdAt", SORTABLE_FIELDS);
  const filter = await buildFilter(query);

  if (isDoctor(requester)) {
    filter.userId = requester.id;
  } else {
    applyStudentVisibility(filter, requester);
  }

  const { results, totalResults } = await paginate(prisma.doctor, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: DOCTOR_INCLUDE,
  });

  return { results: serialize(results, DOCTOR_WITH_ASSIGNMENTS_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getDoctorById = async (id, requester) => {
  const filter = { id, isDeleted: false };

  if (isDoctor(requester)) {
    filter.userId = requester.id;
  } else {
    applyStudentVisibility(filter, requester);
  }

  const doctor = await prisma.doctor.findFirst({ where: filter, include: DOCTOR_INCLUDE });

  if (!doctor) {
    throw ApiError.notFound("Doctor not found");
  }

  return serialize(doctor, DOCTOR_WITH_ASSIGNMENTS_MANIFEST);
};

// Deprecated: POST /administrative-accounts (role: "doctor") is now the one
// canonical way to create a doctor account. This route is kept for backward
// compatibility and delegates into that same service — so there is exactly
// one implementation that creates a User + Doctor + DoctorAssignments —
// only the request/response shape is adapted here for existing callers.
const createDoctor = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create doctor profiles");
  }

  const { name, email, password, assignments, description, isActive, isVisible } = data;

  const account = await administrativeAccountService.createAccount(
    { name, email, password, role: "doctor", assignments, description, isActive, isVisible },
    requester
  );

  const doctor = await prisma.doctor.findFirst({ where: { userId: account._id }, include: DOCTOR_INCLUDE });
  return serialize(doctor, DOCTOR_WITH_ASSIGNMENTS_MANIFEST);
};

const updateDoctor = async (id, data, requester) => {
  const filter = { id, isDeleted: false };

  if (isDoctor(requester)) {
    filter.userId = requester.id;
  } else if (!isAdmin(requester)) {
    throw ApiError.forbidden("You do not have access to this doctor profile");
  }

  const { assignments, email, name, description, ...doctorData } = data;
  if (isDoctor(requester) && assignments !== undefined) {
    throw ApiError.forbidden("Only administrators can change doctor assignments");
  }

  try {
    const doctorId = await prisma.$transaction(async (tx) => {
      const doctor = await tx.doctor.findFirst({ where: filter });

      if (!doctor) {
        throw ApiError.notFound("Doctor not found");
      }

      if (assignments !== undefined) {
        await validateAssignments(assignments, tx);
      }

      if (email !== undefined) {
        if (!doctor.userId) {
          throw ApiError.conflict("This doctor profile has no linked user account");
        }

        const normalizedEmail = normalizeEmail(email);
        const existingUser = await tx.user.count({
          where: { id: { not: doctor.userId }, email: normalizedEmail },
        });

        if (existingUser > 0) {
          throw ApiError.conflict("A user with this email already exists");
        }

        await tx.user.update({ where: { id: doctor.userId }, data: { email: normalizedEmail } });
      }

      if (name !== undefined && doctor.userId) {
        await tx.user.update({ where: { id: doctor.userId }, data: { name: getUserDisplayName(name) } });
      }

      await tx.doctor.update({
        where: { id: doctor.id },
        data: {
          ...doctorData,
          ...(name !== undefined ? toBilingualColumns("name", name) : {}),
          ...(description !== undefined ? toBilingualColumns("description", description) : {}),
          updatedBy: requester.id,
        },
      });

      if (assignments !== undefined) {
        await syncDoctorAssignments(doctor.id, assignments, tx);
      }

      return doctor.id;
    });

    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId }, include: DOCTOR_INCLUDE });
    return serialize(doctor, DOCTOR_WITH_ASSIGNMENTS_MANIFEST);
  } catch (error) {
    return throwEmailConflict(error);
  }
};

const deleteDoctor = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete doctor profiles");
  }

  const doctor = await prisma.$transaction(async (tx) => {
    const doctor = await tx.doctor.findFirst({ where: { id, isDeleted: false } });

    if (!doctor) {
      throw ApiError.notFound("Doctor not found");
    }

    // This also rejects deletion when an assignment is still referenced by
    // lecture or upload content, preventing orphaned ownership records.
    await syncDoctorAssignments(doctor.id, [], tx);
    await tx.doctor.delete({ where: { id: doctor.id } });

    if (doctor.userId) {
      await tx.refreshToken.deleteMany({ where: { userId: doctor.userId } });
      await tx.user.delete({ where: { id: doctor.userId } });
    }

    return doctor;
  });

  return serialize(doctor, DOCTOR_MANIFEST);
};

module.exports = { listDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
