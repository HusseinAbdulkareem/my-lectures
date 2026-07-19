const { prisma } = require("../config/prisma");

// Shared by doctorScope.js (assignments owned by a doctor) and
// studentScope.js (assignments within a student's own stage) — both reduce
// to "a set of DoctorAssignment ids", and Lecture/Quiz are derived from that
// set identically regardless of where the ids came from.
const getLectureIdsForAssignments = async (assignmentIds) => {
  const lectures = await prisma.lecture.findMany({
    where: { assignmentId: { in: assignmentIds }, isDeleted: false },
    select: { id: true },
  });
  return lectures.map((lecture) => lecture.id);
};

const getQuizIdsForLectures = async (lectureIds) => {
  const quizzes = await prisma.quiz.findMany({
    where: { lectureId: { in: lectureIds }, isDeleted: false },
    select: { id: true },
  });
  return quizzes.map((quiz) => quiz.id);
};

const getQuizIdsForAssignments = async (assignmentIds) => getQuizIdsForLectures(await getLectureIdsForAssignments(assignmentIds));

module.exports = { getLectureIdsForAssignments, getQuizIdsForLectures, getQuizIdsForAssignments };
