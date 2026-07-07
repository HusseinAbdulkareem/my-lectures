import { create } from 'zustand';

export const useAppStore = create((set) => ({
  selectedYear: 2,
  isOnboarded: false,
  notificationPreferences: {
    lecture: true,
    quiz: true,
    subscription: true,
    announcement: true,
  },

  setYear: (year) => set({ selectedYear: year }),
  completeOnboarding: () => set({ isOnboarded: true }),
  setNotificationPreference: (key, value) =>
    set((state) => ({
      notificationPreferences: { ...state.notificationPreferences, [key]: value },
    })),
}));

export default useAppStore;
