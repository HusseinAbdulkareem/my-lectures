import { create } from 'zustand';
import { DEFAULT_UNIVERSITY_ID } from '../mock/universities';

export const useAppStore = create((set) => ({
  selectedUniversityId: DEFAULT_UNIVERSITY_ID,
  selectedYear: 2,
  isOnboarded: false,
  notificationPreferences: {
    lecture: true,
    quiz: true,
    subscription: true,
    announcement: true,
  },

  setUniversity: (universityId) => set({ selectedUniversityId: universityId }),
  setYear: (year) => set({ selectedYear: year }),
  completeOnboarding: () => set({ isOnboarded: true }),
  setNotificationPreference: (key, value) =>
    set((state) => ({
      notificationPreferences: { ...state.notificationPreferences, [key]: value },
    })),
}));

export default useAppStore;
