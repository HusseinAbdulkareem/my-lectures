const Doctor = require("../modules/doctors/doctor.model");
const DoctorAssignment = require("../modules/doctors/doctorAssignment.model");
const ApiError = require("./ApiError");
const { getLectureIdsForAssignments, getQuizIdsForLectures } = require("./contentScope");

const isAdmin = (requester) => requester.role === "admin";
const isDoctor = (requester) => requester.role === "doctor";

// Resolves the caller's own Doctor profile id from req.user.id (never from a
// request param/body). A "doctor" role JWT with no linked Doctor profile is
// treated as having no access, not as a server error.
const getOwnDoctorId = async (requester) => {
  const doctor = await Doctor.findOne({ user: requester.id, isDeleted: false }).select("_id");

  if (!doctor) {
    throw ApiError.forbidden("No doctor profile is linked to your account");
  }

  return doctor._id;
};

const getOwnAssignmentIds = (doctorId) => DoctorAssignment.find({ doctor: doctorId }).distinct("_id");

const getOwnLectureIds = async (doctorId) => getLectureIdsForAssignments(await getOwnAssignmentIds(doctorId));

// Quizzes with no `lecture` set have no derivable doctor owner and are
// intentionally excluded here (fail closed rather than guess an owner).
const getOwnQuizIds = async (doctorId) => getQuizIdsForLectures(await getOwnLectureIds(doctorId));

// Ownership chain: DoctorAssignment -> Stage -> Student. A doctor "owns"
// every student registered in one of their assigned stages, full stop —
// never derived from Attempts/Quizzes/Lectures. A student who has never
// opened a lecture or taken a quiz is still one of the doctor's students.
const getOwnStageIds = (doctorId) => DoctorAssignment.find({ doctor: doctorId }).distinct("stage");

module.exports = {
  isAdmin,
  isDoctor,
  getOwnDoctorId,
  getOwnAssignmentIds,
  getOwnLectureIds,
  getOwnQuizIds,
  getOwnStageIds,
};
