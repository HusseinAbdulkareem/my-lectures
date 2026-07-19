import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const ONBOARDED_KEY = 'aper.isOnboarded';
const LAST_ROUTE_KEY = 'aper.lastRoute';

// Entry/pre-auth screens are never a valid "place to resume into" — landing
// back on one of these after a reload would just replay the entry flow, not
// restore anything. Everything else (tabs, detail screens, settings, ...)
// is fair game.
const EXCLUDED_ROUTES = [
  '/',
  '/onboarding',
  '/welcome',
  '/login',
  '/register',
  '/verification',
  '/forgot-password',
  '/choose-stage',
];

function isRestorableRoute(path) {
  if (!path) return false;
  return !EXCLUDED_ROUTES.includes(path);
}

export const useAppStore = create((set) => ({
  selectedYear: 2,
  isOnboarded: false,
  isHydrated: false,
  lastRoute: null,
  notificationPreferences: {
    lecture: true,
    quiz: true,
    subscription: true,
    announcement: true,
  },

  // Called once on app start (see app/index.jsx), alongside authStore's own
  // bootstrap — restores onboarding status and the last screen the user was
  // on so a reload doesn't send them all the way back to onboarding/Home.
  hydrate: async () => {
    try {
      const [onboardedRaw, lastRoute] = await Promise.all([
        SecureStore.getItemAsync(ONBOARDED_KEY),
        SecureStore.getItemAsync(LAST_ROUTE_KEY),
      ]);
      set({ isOnboarded: onboardedRaw === '1', lastRoute: lastRoute ?? null, isHydrated: true });
    } catch (error) {
      set({ isHydrated: true });
    }
  },

  setYear: (year) => set({ selectedYear: year }),

  completeOnboarding: () => {
    set({ isOnboarded: true });
    SecureStore.setItemAsync(ONBOARDED_KEY, '1').catch(() => {});
  },

  // Called on every navigation (see app/_layout.jsx's RouteTracker) so the
  // next reload can put the user back where they were, not just at Home.
  setLastRoute: (path) => {
    if (!isRestorableRoute(path)) return;
    set({ lastRoute: path });
    SecureStore.setItemAsync(LAST_ROUTE_KEY, path).catch(() => {});
  },

  // Called on logout (see store/authStore.js#clear) — restoring into a
  // screen that required authentication after signing out would be wrong.
  clearLastRoute: () => {
    set({ lastRoute: null });
    SecureStore.deleteItemAsync(LAST_ROUTE_KEY).catch(() => {});
  },

  setNotificationPreference: (key, value) =>
    set((state) => ({
      notificationPreferences: { ...state.notificationPreferences, [key]: value },
    })),
}));

export default useAppStore;
