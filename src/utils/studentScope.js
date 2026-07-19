const { prisma } = require("../config/prisma");
const ApiError = require("./ApiError");
const { getLectureIdsForAssignments, getQuizIdsForLectures } = require("./contentScope");

// Resolves the caller's own enrolled Stage id from req.user.id (never from a
// request param/body). A "student" role JWT with no active Student profile
// is treated as having no access, not as a server error — mirrors
// doctorScope.getOwnDoctorId.
const getOwnStageId = async (requester) => {
  const student = await prisma.student.findFirst({
    where: { userId: requester.id, isActive: true, isDeleted: false },
    select: { stageId: true },
  });

  if (!student) {
    throw ApiError.forbidden("No active student profile is linked to your account");
  }

  return student.stageId;
};

// A student's own content chain: their Stage -> DoctorAssignments in that
// stage -> Lectures -> Quizzes. `extraFilter` lets a caller narrow further
// (e.g. by subject/doctor query params) without ever widening past the
// student's own stage — a client-supplied `stage` is never honored here.
const getOwnAssignmentIds = async (requester, extraFilter = {}) => {
  const stageId = await getOwnStageId(requester);
  const assignments = await prisma.doctorAssignment.findMany({
    where: { ...extraFilter, stageId },
    select: { id: true },
  });
  return assignments.map((assignment) => assignment.id);
};

const getOwnLectureIds = async (requester, extraFilter = {}) =>
  getLectureIdsForAssignments(await getOwnAssignmentIds(requester, extraFilter));

const getOwnQuizIds = async (requester, extraFilter = {}) =>
  getQuizIdsForLectures(await getOwnLectureIds(requester, extraFilter));

module.exports = { getOwnStageId, getOwnAssignmentIds, getOwnLectureIds, getOwnQuizIds };
