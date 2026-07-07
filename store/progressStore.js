import { create } from 'zustand';

export const useProgressStore = create((set, get) => ({
  completedLectureIds: [],
  quizScores: {},

  markLectureCompleted: (lectureId) =>
    set((state) => ({
      completedLectureIds: state.completedLectureIds.includes(lectureId)
        ? state.completedLectureIds
        : [...state.completedLectureIds, lectureId],
    })),

  isLectureCompleted: (lectureId) => get().completedLectureIds.includes(lectureId),

  setQuizScore: (quizId, score) =>
    set((state) => ({
      quizScores: { ...state.quizScores, [quizId]: score },
    })),

  getQuizScore: (quizId) => get().quizScores[quizId] ?? null,
}));

export default useProgressStore;
