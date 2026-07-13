const DoctorAssignment = require("./doctorAssignment.model");
const Stage = require("../stages/stage.model");
const Subject = require("../subjects/subject.model");
const Lecture = require("../lectures/lecture.model");
const Upload = require("../uploads/upload.model");
const ApiError = require("../../utils/ApiError");

const assignmentPopulate = [
  { path: "doctor", select: "user name description isActive isVisible" },
  { path: "stage", select: "name description order isActive isVisible" },
  { path: "subject", select: "name description isActive isVisible" },
];

const assignmentKey = ({ stage, subject }) => `${stage}:${subject}`;

const withSession = (query, session) => (session ? query.session(session) : query);

const validateAssignments = async (assignments, { session } = {}) => {
  const keys = assignments.map(assignmentKey);

  if (new Set(keys).size !== keys.length) {
    throw ApiError.badRequest("Duplicate doctor assignments are not allowed");
  }

  const stageIds = [...new Set(assignments.map(({ stage }) => String(stage)))];
  const subjectIds = [...new Set(assignments.map(({ subject }) => String(subject)))];
  const stageCount = await withSession(
    Stage.countDocuments({ _id: { $in: stageIds }, isDeleted: false }),
    session
  );
  const subjectCount = await withSession(
    Subject.countDocuments({ _id: { $in: subjectIds }, isDeleted: false }),
    session
  );

  if (stageCount !== stageIds.length) {
    throw ApiError.badRequest("One or more assignment stages do not exist");
  }

  if (subjectCount !== subjectIds.length) {
    throw ApiError.badRequest("One or more assignment subjects do not exist");
  }
};

const syncDoctorAssignments = async (doctorId, assignments, { session } = {}) => {
  await validateAssignments(assignments, { session });

  const existing = await withSession(DoctorAssignment.find({ doctor: doctorId }), session);
  const desiredKeys = new Set(assignments.map(assignmentKey));
  const removedIds = existing
    .filter((assignment) => !desiredKeys.has(assignmentKey(assignment)))
    .map((assignment) => assignment._id);

  if (removedIds.length) {
    const lectureInUse = await withSession(
      Lecture.exists({ assignment: { $in: removedIds } }),
      session
    );
    const uploadInUse = await withSession(
      Upload.exists({ assignment: { $in: removedIds } }),
      session
    );

    if (lectureInUse || uploadInUse) {
      throw ApiError.conflict("An assignment linked to lectures or uploads cannot be removed");
    }
  }

  if (assignments.length) {
    await DoctorAssignment.bulkWrite(
      assignments.map(({ stage, subject }) => ({
        updateOne: {
          filter: { doctor: doctorId, stage, subject },
          update: { $setOnInsert: { doctor: doctorId, stage, subject } },
          upsert: true,
        },
      })),
      session ? { session } : undefined
    );
  }

  if (removedIds.length) {
    await withSession(DoctorAssignment.deleteMany({ _id: { $in: removedIds } }), session);
  }

  return withSession(
    DoctorAssignment.find({ doctor: doctorId }).populate(assignmentPopulate),
    session
  );
};

const getAssignmentForRequester = async (assignmentId, requester) => {
  const assignment = await DoctorAssignment.findById(assignmentId).populate(assignmentPopulate);

  if (!assignment || !assignment.doctor) {
    throw ApiError.badRequest("Doctor assignment not found");
  }

  if (requester.role === "doctor" && String(assignment.doctor.user) !== String(requester.id)) {
    throw ApiError.forbidden("You do not have access to this doctor assignment");
  }

  return assignment;
};

const getAssignmentIdsForDoctor = (doctorId) =>
  DoctorAssignment.find({ doctor: doctorId }).distinct("_id");

module.exports = {
  assignmentPopulate,
  validateAssignments,
  syncDoctorAssignments,
  getAssignmentForRequester,
  getAssignmentIdsForDoctor,
};
