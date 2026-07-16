import { useCallback, useEffect, useMemo, useState } from 'react';
import useAuthStore from '../store/authStore';
import homeService from '../services/homeService';

// POST /auth/register is the only endpoint that ever returns the student's
// Stage (see store/authStore.js) — a session that started via login only
// (e.g. a fresh install) may not have one. Stage-dependent sections handle
// that by simply not fetching/rendering rather than guessing.
function getStageId(student) {
  const stage = student?.stage;
  if (!stage) return null;
  return typeof stage === 'string' ? stage : (stage._id ?? null);
}

function getStageName(student, language) {
  const stage = student?.stage;
  if (!stage || typeof stage === 'string') return null;
  return stage.name?.[language] ?? stage.name?.en ?? stage.name?.ar ?? null;
}

const idle = { data: null, isLoading: true, error: null };

export function useHome(language) {
  const user = useAuthStore((state) => state.user);
  const student = useAuthStore((state) => state.student);

  const stageId = useMemo(() => getStageId(student), [student]);
  const stageName = useMemo(() => getStageName(student, language), [student, language]);

  const [subjects, setSubjects] = useState(idle);
  const [freeLectures, setFreeLectures] = useState(idle);
  const [quizzes, setQuizzes] = useState(idle);
  const [attempts, setAttempts] = useState(idle);
  const [notifications, setNotifications] = useState(idle);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;

    // Subjects aren't stage-scoped server-side (unlike lectures/quizzes/
    // notifications — see homeService.js), so without a known stageId there
    // is no way to honestly limit results to the student's own stage. The
    // section is left in its initial (loading→then never-resolved) state
    // here; app/(tabs)/home.jsx only renders it at all when stageId exists.
    if (!stageId) {
      setSubjects({ data: null, isLoading: false, error: null });
    } else {
      setSubjects((prev) => ({ ...prev, isLoading: true, error: null }));
      homeService
        .getSubjectsByStage(stageId)
        .then((data) => isMounted && setSubjects({ data, isLoading: false, error: null }))
        .catch((error) => isMounted && setSubjects({ data: null, isLoading: false, error }));
    }

    setFreeLectures((prev) => ({ ...prev, isLoading: true, error: null }));
    homeService
      .getFreeLectures()
      .then((data) => isMounted && setFreeLectures({ data, isLoading: false, error: null }))
      .catch((error) => isMounted && setFreeLectures({ data: null, isLoading: false, error }));

    setQuizzes((prev) => ({ ...prev, isLoading: true, error: null }));
    homeService
      .getUpcomingQuizzes()
      .then((data) => isMounted && setQuizzes({ data, isLoading: false, error: null }))
      .catch((error) => isMounted && setQuizzes({ data: null, isLoading: false, error }));

    setAttempts((prev) => ({ ...prev, isLoading: true, error: null }));
    homeService
      .getMyAttempts()
      .then((data) => isMounted && setAttempts({ data, isLoading: false, error: null }))
      .catch((error) => isMounted && setAttempts({ data: null, isLoading: false, error }));

    setNotifications((prev) => ({ ...prev, isLoading: true, error: null }));
    homeService
      .getRecentNotifications()
      .then((data) => isMounted && setNotifications({ data, isLoading: false, error: null }))
      .catch((error) => isMounted && setNotifications({ data: null, isLoading: false, error }));

    return () => {
      isMounted = false;
    };
  }, [stageId, refreshIndex]);

  const refresh = useCallback(() => setRefreshIndex((n) => n + 1), []);

  const upcomingQuizzes = useMemo(() => {
    if (!quizzes.data) return [];
    const now = Date.now();
    return quizzes.data.items
      .filter((quiz) => quiz.startDate && new Date(quiz.startDate).getTime() > now)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  }, [quizzes.data]);

  const completedQuizCount = useMemo(() => {
    if (!attempts.data) return 0;
    return new Set(attempts.data.map((attempt) => attempt.quiz?._id ?? attempt.quiz)).size;
  }, [attempts.data]);

  const totalQuizCount = quizzes.data?.total ?? 0;

  const isInitialLoading =
    subjects.isLoading ||
    freeLectures.isLoading ||
    quizzes.isLoading ||
    attempts.isLoading ||
    notifications.isLoading;

  return {
    userName: user?.name ?? null,
    stageId,
    stageName,
    subjects,
    freeLectures,
    quizzesSection: quizzes,
    upcomingQuizzes,
    completedQuizCount,
    totalQuizCount,
    notifications,
    isInitialLoading,
    refresh,
  };
}

export default useHome;
