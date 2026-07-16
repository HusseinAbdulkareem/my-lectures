import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import apiClient, { configureAuthInterceptors, getBackendErrorMessage } from '../services/api';
import useLanguageStore from './languageStore';
import { getDeviceId } from '../utils/deviceId';

const ACCESS_TOKEN_KEY = 'aper.accessToken';
const REFRESH_TOKEN_KEY = 'aper.refreshToken';
const USER_KEY = 'aper.user';
// POST /auth/register is the only backend endpoint that ever returns the
// caller's Student profile (with populated stage) — login/refresh/users/me
// do not. This is persisted so a student's stage is still known on later
// app opens (same install), without ever re-fetching it from an endpoint
// that doesn't return it. See homeService/useHome for how a missing stage
// (e.g. a login-only session on a fresh install) is handled: the
// stage-dependent Home sections are hidden rather than guessed at.
const STUDENT_KEY = 'aper.student';

async function persistTokens({ accessToken, refreshToken }) {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

async function persistUser(user) {
  if (user) {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  } else {
    await SecureStore.deleteItemAsync(USER_KEY);
  }
}

async function persistStudent(student) {
  if (student) {
    await SecureStore.setItemAsync(STUDENT_KEY, JSON.stringify(student));
  } else {
    await SecureStore.deleteItemAsync(STUDENT_KEY);
  }
}

async function clearPersistedSession() {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
    SecureStore.deleteItemAsync(STUDENT_KEY),
  ]);
}

function resolveErrorMessage(error) {
  const backendMessage = getBackendErrorMessage(error);
  if (backendMessage) return backendMessage;

  const translate = useLanguageStore.getState().translate;
  return error?.response ? translate('auth.errors.generic') : translate('auth.errors.network');
}

export const useAuthStore = create((set, get) => ({
  user: null,
  student: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  isBootstrapping: true,
  isSubscribed: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const deviceId = await getDeviceId();
      const response = await apiClient.post('/auth/login', {
        email,
        password,
        platform: 'mobile',
        deviceId,
      });

      // The backend wraps every response as { success, data: {...} } — the
      // actual tokens/user live one level deeper than axios's response.data.
      // Note: login does not return a `student` object (only register
      // does) — any previously-persisted student/stage is left untouched.
      const { accessToken, refreshToken, user } = response.data.data;

      await persistTokens({ accessToken, refreshToken });
      await persistUser(user);
      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
      return { success: true };
    } catch (error) {
      const message = resolveErrorMessage(error);
      set({ isLoading: false, error: message });
      return { success: false, error: message, status: error?.response?.status };
    }
  },

  register: async ({ name, email, password, stageId }) => {
    set({ isLoading: true, error: null });
    try {
      const deviceId = await getDeviceId();
      const payload = { name, email, password, stageId, platform: 'mobile', deviceId };
      if (__DEV__) {
        console.log('[authStore] POST /auth/register payload:', JSON.stringify({ ...payload, password: '***' }));
      }
      const response = await apiClient.post('/auth/register', payload);

      // Same envelope as login: real payload is under response.data.data.
      // Register is the only call that also returns `student` (with its
      // populated stage) — captured here since no other endpoint provides it.
      const { accessToken, refreshToken, user, student } = response.data.data;

      await persistTokens({ accessToken, refreshToken });
      await persistUser(user);
      await persistStudent(student);
      set({
        user,
        student: student ?? null,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
      return { success: true };
    } catch (error) {
      const message = resolveErrorMessage(error);
      set({ isLoading: false, error: message });
      return { success: false, error: message, status: error?.response?.status };
    }
  },

  // Rotates the refresh token: the backend returns a new accessToken AND a
  // new refreshToken, both of which replace what's stored. Used by splash
  // bootstrap and by the axios 401 interceptor (services/api.js).
  refresh: async () => {
    const { refreshToken } = get();
    if (!refreshToken) throw new Error('No refresh token available');

    const deviceId = await getDeviceId();
    const response = await apiClient.post('/auth/refresh', { refreshToken, deviceId });

    // Same envelope as login/register: real payload is under response.data.data.
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data;

    await persistTokens({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    set({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    return newAccessToken;
  },

  logout: async () => {
    try {
      const deviceId = await getDeviceId();
      await apiClient.post('/auth/logout', { deviceId });
    } catch (error) {
      // Best-effort: even if the network call fails (offline, already-dead
      // session), the user must never be left stuck in a logged-in state
      // locally — proceed to clear regardless.
    }
    await get().clear();
  },

  // Called once on app start (see app/index.jsx). Reads any persisted
  // refresh token, rotates it, then loads the profile — never trusts a
  // persisted access token or user object on its own.
  bootstrap: async () => {
    set({ isBootstrapping: true });
    try {
      const [accessToken, refreshToken, userRaw, studentRaw] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
        SecureStore.getItemAsync(STUDENT_KEY),
      ]);

      if (!refreshToken) {
        set({ isBootstrapping: false, isAuthenticated: false });
        return;
      }

      set({
        accessToken: accessToken ?? null,
        refreshToken,
        user: userRaw ? JSON.parse(userRaw) : null,
        student: studentRaw ? JSON.parse(studentRaw) : null,
      });

      await get().refresh();
      // Same envelope as the other auth endpoints: real payload is under
      // response.data.data.
      const usersMeResponse = await apiClient.get('/users/me');
      const user = usersMeResponse.data.data;
      await persistUser(user);
      set({ user, isAuthenticated: true, isBootstrapping: false });
    } catch (error) {
      await get().clear();
      set({ isBootstrapping: false });
    }
  },

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  updateProfile: (profile) =>
    set((state) => ({
      user: { ...state.user, ...profile },
      isAuthenticated: true,
    })),

  activateSubscription: () => set({ isSubscribed: true }),

  clear: async () => {
    await clearPersistedSession();
    set({
      user: null,
      student: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },
}));

configureAuthInterceptors({
  getAccessToken: () => useAuthStore.getState().accessToken,
  refreshSession: () => useAuthStore.getState().refresh(),
  onSessionExpired: () => {
    useAuthStore.getState().clear();
  },
});

export default useAuthStore;
