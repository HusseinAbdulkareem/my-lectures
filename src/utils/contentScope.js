const Lecture = require("../modules/lectures/lecture.model");
const Quiz = require("../modules/quizzes/quiz.model");

// Shared by doctorScope.js (assignments owned by a doctor) and
// studentScope.js (assignments within a student's own stage) — both reduce
// to "a set of DoctorAssignment ids", and Lecture/Quiz are derived from that
// set identically regardless of where the ids came from.
const getLectureIdsForAssignments = (assignmentIds) =>
  Lecture.find({ assignment: { $in: assignmentIds }, isDeleted: false }).distinct("_id");

const getQuizIdsForLectures = (lectureIds) =>
  Quiz.find({ lecture: { $in: lectureIds }, isDeleted: false }).distinct("_id");

const getQuizIdsForAssignments = async (assignmentIds) =>
  getQuizIdsForLectures(await getLectureIdsForAssignments(assignmentIds));

module.exports = { getLectureIdsForAssignments, getQuizIdsForLectures, getQuizIdsForAssignments };
