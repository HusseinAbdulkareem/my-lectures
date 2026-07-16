import apiClient from './api';

// Every endpoint here responds with
// { success, statusCode, message, data, meta? } — confirmed against the
// backend source for /subjects, /subjects/:id, and /lectures (see
// services/homeService.js for the same pattern already verified for /stages,
// /auth/*, /quizzes, /notifications, /attempts).

// Subjects are NOT stage-scoped server-side for students — only
// isActive/isVisible are enforced (see applyStudentVisibility on the
// backend). `stageId` must be the student's own, real, backend-confirmed
// stage id (from the authenticated student's profile) — never a
// client-guessed or user-selectable value, and never omitted in favor of
// client-side filtering of an unscoped list.
async function getSubjectsByStage(stageId, { limit = 50 } = {}) {
  const { data } = await apiClient.get('/subjects', { params: { stage: stageId, limit } });
  return data.data;
}

async function getSubjectById(subjectId) {
  const { data } = await apiClient.get(`/subjects/${subjectId}`);
  return data.data;
}

// Auto-scoped to the caller's own stage server-side for students
// (studentScope.getOwnAssignmentIds) — `subject` only narrows further
// within that stage, it can never widen past it.
async function getLecturesBySubject(subjectId, { limit = 100 } = {}) {
  const { data } = await apiClient.get('/lectures', { params: { subject: subjectId, limit } });
  return data.data;
}

export const subjectService = {
  getSubjectsByStage,
  getSubjectById,
  getLecturesBySubject,
};

export default subjectService;
