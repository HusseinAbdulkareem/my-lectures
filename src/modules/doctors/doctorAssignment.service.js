const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { serialize } = require("../../utils/serialize");
const { DOCTOR_ASSIGNMENT_MANIFEST } = require("../../utils/serializeManifests");

const assignmentInclude = {
  doctor: { select: { id: true, userId: true, nameAr: true, nameEn: true, descriptionAr: true, descriptionEn: true, isActive: true, isVisible: true } },
  stage: { select: { id: true, nameAr: true, nameEn: true, descriptionAr: true, descriptionEn: true, order: true, isActive: true, isVisible: true } },
  subject: { select: { id: true, nameAr: true, nameEn: true, descriptionAr: true, descriptionEn: true, isActive: true, isVisible: true } },
};

const assignmentKey = ({ stage, subject }) => `${stage}:${subject}`;

// `client` is either the shared `prisma` singleton or a `tx` handed down by
// a caller's `prisma.$transaction(async (tx) => ...)` — replaces the old
// session-chaining pattern, since Prisma transactions swap out the whole
// client rather than modifying individual queries.
const validateAssignments = async (assignments, client = prisma) => {
  const keys = assignments.map(assignmentKey);

  if (new Set(keys).size !== keys.length) {
    throw ApiError.badRequest("Duplicate doctor assignments are not allowed");
  }

  const stageIds = [...new Set(assignments.map(({ stage }) => String(stage)))];
  const subjectIds = [...new Set(assignments.map(({ subject }) => String(subject)))];
  const stageCount = await client.stage.count({ where: { id: { in: stageIds }, isDeleted: false } });
  const subjectCount = await client.subject.count({ where: { id: { in: subjectIds }, isDeleted: false } });

  if (stageCount !== stageIds.length) {
    throw ApiError.badRequest("One or more assignment stages do not exist");
  }

  if (subjectCount !== subjectIds.length) {
    throw ApiError.badRequest("One or more assignment subjects do not exist");
  }
};

const syncDoctorAssignments = async (doctorId, assignments, client = prisma) => {
  await validateAssignments(assignments, client);

  const existing = await client.doctorAssignment.findMany({ where: { doctorId } });
  const desiredKeys = new Set(assignments.map(({ stage, subject }) => assignmentKey({ stage, subject })));
  const removedIds = existing
    .filter((assignment) => !desiredKeys.has(assignmentKey({ stage: assignment.stageId, subject: assignment.subjectId })))
    .map((assignment) => assignment.id);

  if (removedIds.length) {
    const lectureInUse = await client.lecture.count({ where: { assignmentId: { in: removedIds } } });
    const uploadInUse = await client.upload.count({ where: { assignmentId: { in: removedIds } } });

    if (lectureInUse > 0 || uploadInUse > 0) {
      throw ApiError.conflict("An assignment linked to lectures or uploads cannot be removed");
    }
  }

  for (const { stage, subject } of assignments) {
    await client.doctorAssignment.upsert({
      where: { doctorId_stageId_subjectId: { doctorId, stageId: stage, subjectId: subject } },
      create: { doctorId, stageId: stage, subjectId: subject },
      update: {},
    });
  }

  if (removedIds.length) {
    await client.doctorAssignment.deleteMany({ where: { id: { in: removedIds } } });
  }

  const result = await client.doctorAssignment.findMany({ where: { doctorId }, include: assignmentInclude });
  return serialize(result, DOCTOR_ASSIGNMENT_MANIFEST);
};

const getAssignmentForRequester = async (assignmentId, requester) => {
  const assignment = await prisma.doctorAssignment.findUnique({ where: { id: assignmentId }, include: assignmentInclude });

  if (!assignment || !assignment.doctor) {
    throw ApiError.badRequest("Doctor assignment not found");
  }

  if (requester.role === "doctor" && assignment.doctor.userId !== requester.id) {
    throw ApiError.forbidden("You do not have access to this doctor assignment");
  }

  return serialize(assignment, DOCTOR_ASSIGNMENT_MANIFEST);
};

const getAssignmentIdsForDoctor = async (doctorId) => {
  const assignments = await prisma.doctorAssignment.findMany({ where: { doctorId }, select: { id: true } });
  return assignments.map((assignment) => assignment.id);
};

module.exports = {
  assignmentInclude,
  validateAssignments,
  syncDoctorAssignments,
  getAssignmentForRequester,
  getAssignmentIdsForDoctor,
};
