import { useCallback, useEffect, useMemo, useState } from 'react';
import subjectService from '../services/subjectService';

const idle = { data: null, isLoading: true, error: null };

export function useCourseDetails(subjectId) {
  const [subject, setSubject] = useState(idle);
  const [lectures, setLectures] = useState(idle);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    if (!subjectId) {
      setSubject({ data: null, isLoading: false, error: null });
      setLectures({ data: null, isLoading: false, error: null });
      return () => {
        isMounted = false;
      };
    }

    setSubject((prev) => ({ ...prev, isLoading: true, error: null }));
    subjectService
      .getSubjectById(subjectId)
      .then((data) => {
        if (isMounted) setSubject({ data, isLoading: false, error: null });
      })
      .catch((error) => {
        if (isMounted) setSubject({ data: null, isLoading: false, error });
      });

    setLectures((prev) => ({ ...prev, isLoading: true, error: null }));
    subjectService
      .getLecturesBySubject(subjectId)
      .then((data) => {
        if (isMounted) setLectures({ data, isLoading: false, error: null });
      })
      .catch((error) => {
        if (isMounted) setLectures({ data: null, isLoading: false, error });
      });

    return () => {
      isMounted = false;
    };
  }, [subjectId, refreshIndex]);

  const refresh = useCallback(() => setRefreshIndex((n) => n + 1), []);

  const sortedLectures = useMemo(() => {
    if (!lectures.data) return [];
    return [...lectures.data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [lectures.data]);

  // The Subject model itself has no doctor field — a doctor is only known
  // through a Lecture's populated assignment. If the subject has no
  // lectures yet, there is genuinely no doctor to show (not invented).
  const doctorName = useMemo(() => {
    const withDoctor = sortedLectures.find((lecture) => lecture.assignment?.doctor?.name);
    return withDoctor?.assignment?.doctor?.name ?? null;
  }, [sortedLectures]);

  const freeLectures = useMemo(
    () => sortedLectures.filter((lecture) => lecture.isFree),
    [sortedLectures]
  );
  const lockedLectures = useMemo(
    () => sortedLectures.filter((lecture) => !lecture.isFree),
    [sortedLectures]
  );

  const isInitialLoading = subject.isLoading || lectures.isLoading;

  return {
    subject,
    lectures: { ...lectures, data: sortedLectures },
    lectureCount: sortedLectures.length,
    freeLectures,
    lockedLectures,
    doctorName,
    isInitialLoading,
    refresh,
  };
}

export default useCourseDetails;
