import { create } from 'zustand';
import { DEFAULT_UNIVERSITY_ID } from '../mock/universities';

export const useAppStore = create((set) => ({
  selectedUniversityId: DEFAULT_UNIVERSITY_ID,
  selectedYear: 2,
  isOnboarded: false,

  setUniversity: (universityId) => set({ selectedUniversityId: universityId }),
  setYear: (year) => set({ selectedYear: year }),
  completeOnboarding: () => set({ isOnboarded: true }),
}));

export default useAppStore;
