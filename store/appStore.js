import { create } from 'zustand';
import { DEFAULT_UNIVERSITY_ID } from '../mock/universities';

export const useAppStore = create((set) => ({
  selectedUniversityId: DEFAULT_UNIVERSITY_ID,
  selectedYear: 2,
  isOnboarded: false,
  appearanceMode: 'light',
  notificationPreferences: {
    lecture: true,
    quiz: true,
    subscription: true,
    announcement: true,
  },
  autoPlayVideos: true,
  videoQuality: 'auto',
  quizPreferences: {
    showTimer: true,
    instantFeedback: false,
  },

  setUniversity: (universityId) => set({ selectedUniversityId: universityId }),
  setYear: (year) => set({ selectedYear: year }),
  completeOnboarding: () => set({ isOnboarded: true }),
  setAppearanceMode: (appearanceMode) => set({ appearanceMode }),
  setNotificationPreference: (key, value) =>
    set((state) => ({
      notificationPreferences: { ...state.notificationPreferences, [key]: value },
    })),
  setAutoPlayVideos: (autoPlayVideos) => set({ autoPlayVideos }),
  setVideoQuality: (videoQuality) => set({ videoQuality }),
  setQuizPreference: (key, value) =>
    set((state) => ({
      quizPreferences: { ...state.quizPreferences, [key]: value },
    })),
}));

export default useAppStore;
