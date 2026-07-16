import apiClient from './api';

// Every list endpoint on this backend responds with
// { success, statusCode, message, data: [...], meta: {...} } — the same
// envelope confirmed for /auth/*, /stages, and /subjects. `data` is read out
// directly; `meta` (pagination) isn't needed for these bounded home previews.

// Not stage-scoped server-side for students (only isActive/isVisible are
// enforced) — a stageId must be supplied by the caller for the result to
// actually be limited to the student's own stage. See hooks/useHome.js for
// what happens when the caller doesn't have one yet.
async function getSubjectsByStage(stageId, { limit = 8 } = {}) {
  const { data } = await apiClient.get('/subjects', { params: { stage: stageId, limit } });
  return data.data;
}

// Auto-scoped to the caller's own stage server-side for students (see
// studentScope.getOwnAssignmentIds on the backend) — no stage param needed
// or honored.
async function getFreeLectures({ limit = 6 } = {}) {
  const { data } = await apiClient.get('/lectures', { params: { isFree: true, limit } });
  return data.data;
}

// Also auto-scoped to the caller's own stage server-side (studentScope.
// getOwnLectureIds). There is no "upcoming only" query param on this
// endpoint, so a wide-enough page is fetched and filtered/sorted by
// startDate client-side — a presentational filter, not a security/ownership
// one (the backend already enforced who may see which quizzes at all).
// `total` (from the pagination meta, independent of `limit`) doubles as the
// real "quizzes available" count so a separate count-only request isn't needed.
async function getUpcomingQuizzes({ limit = 20 } = {}) {
  const { data, meta } = (await apiClient.get('/quizzes', { params: { limit } })).data;
  return { items: data, total: meta?.total ?? data.length };
}

// Server-side targeted (published, in-window, and matching this student's
// audience — all/students/their own stage/their own user id).
async function getRecentNotifications({ limit = 4 } = {}) {
  const { data } = await apiClient.get('/notifications', { params: { limit, sort: '-createdAt' } });
  return data.data;
}

// "students only see their own" per the backend — used to derive a real
// quiz-completion count (no client-side ownership filtering involved).
async function getMyAttempts({ limit = 100 } = {}) {
  const { data } = await apiClient.get('/attempts', { params: { limit } });
  return data.data;
}

export const homeService = {
  getSubjectsByStage,
  getFreeLectures,
  getUpcomingQuizzes,
  getRecentNotifications,
  getMyAttempts,
};

export default homeService;
