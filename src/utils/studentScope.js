const Student = require("../modules/students/student.model");
const DoctorAssignment = require("../modules/doctors/doctorAssignment.model");
const ApiError = require("./ApiError");
const { getLectureIdsForAssignments, getQuizIdsForLectures } = require("./contentScope");

// Resolves the caller's own enrolled Stage id from req.user.id (never from a
// request param/body). A "student" role JWT with no active Student profile
// is treated as having no access, not as a server error — mirrors
// doctorScope.getOwnDoctorId.
const getOwnStageId = async (requester) => {
  const student = await Student.findOne({ user: requester.id, isActive: true, isDeleted: false }).select("stage");

  if (!student) {
    throw ApiError.forbidden("No active student profile is linked to your account");
  }

  return student.stage;
};

// A student's own content chain: their Stage -> DoctorAssignments in that
// stage -> Lectures -> Quizzes. `extraFilter` lets a caller narrow further
// (e.g. by subject/doctor query params) without ever widening past the
// student's own stage — a client-supplied `stage` is never honored here.
const getOwnAssignmentIds = async (requester, extraFilter = {}) => {
  const stageId = await getOwnStageId(requester);
  return DoctorAssignment.find({ ...extraFilter, stage: stageId }).distinct("_id");
};

const getOwnLectureIds = async (requester, extraFilter = {}) =>
  getLectureIdsForAssignments(await getOwnAssignmentIds(requester, extraFilter));

const getOwnQuizIds = async (requester, extraFilter = {}) =>
  getQuizIdsForLectures(await getOwnLectureIds(requester, extraFilter));

module.exports = { getOwnStageId, getOwnAssignmentIds, getOwnLectureIds, getOwnQuizIds };
