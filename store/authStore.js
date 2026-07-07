import { create } from 'zustand';
import { currentUser } from '../mock/users';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isSubscribed: false,

  login: async (identifier, _password) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      set({ user: { ...currentUser, email: identifier }, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ error: 'auth.errors.generic', isLoading: false });
    }
  },

  register: async ({ name, email, phone }) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      set({
        user: { ...currentUser, name, email, phone },
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'auth.errors.generic', isLoading: false });
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  updateProfile: (profile) =>
    set((state) => ({
      user: { ...(state.user ?? currentUser), ...profile },
      isAuthenticated: true,
    })),

  activateSubscription: () => set({ isSubscribed: true }),
}));

export default useAuthStore;
