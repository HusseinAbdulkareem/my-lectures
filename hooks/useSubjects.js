import { useCallback, useEffect, useMemo, useState } from 'react';
import useAuthStore from '../store/authStore';
import subjectService from '../services/subjectService';

// POST /auth/register is the only endpoint that returns the student's Stage
// (see store/authStore.js) — a login-only session may not have one. Subjects
// aren't stage-scoped server-side, so without a real stageId there is no
// safe way to request them at all (see subjectService.js) — the screen
// renders an honest "stage unknown" state instead of guessing or requesting
// an unscoped list.
function getStageId(student) {
  const stage = student?.stage;
  if (!stage) return null;
  return typeof stage === 'string' ? stage : (stage._id ?? null);
}

const idle = { data: null, isLoading: true, error: null };

export function useSubjects() {
  const student = useAuthStore((state) => state.student);
  const stageId = useMemo(() => getStageId(student), [student]);

  const [subjects, setSubjects] = useState(idle);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;

    if (!stageId) {
      setSubjects({ data: null, isLoading: false, error: null });
      return () => {
        isMounted = false;
      };
    }

    setSubjects((prev) => ({ ...prev, isLoading: true, error: null }));
    subjectService
      .getSubjectsByStage(stageId)
      .then((data) => {
        if (isMounted) setSubjects({ data, isLoading: false, error: null });
      })
      .catch((error) => {
        if (isMounted) setSubjects({ data: null, isLoading: false, error });
      });

    return () => {
      isMounted = false;
    };
  }, [stageId, refreshIndex]);

  const refresh = useCallback(() => setRefreshIndex((n) => n + 1), []);

  return { stageId, subjects, refresh };
}

export default useSubjects;
