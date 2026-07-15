import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import apiClient, { configureAuthInterceptors, getBackendErrorMessage } from '../services/api';
import useLanguageStore from './languageStore';
import { getDeviceId } from '../utils/deviceId';

const ACCESS_TOKEN_KEY = 'aper.accessToken';
const REFRESH_TOKEN_KEY = 'aper.refreshToken';
const USER_KEY = 'aper.user';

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

async function clearPersistedSession() {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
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
      if (__DEV__) console.log('[TRACE login] 1. calling POST /auth/login', { email, deviceId });

      const response = await apiClient.post('/auth/login', {
        email,
        password,
        platform: 'mobile',
        deviceId,
      });
      if (__DEV__) console.log('[TRACE login] 2. axios resolved. status:', response.status);
      if (__DEV__) console.log('[TRACE login] 3. response.data:', JSON.stringify(response.data));

      // The backend wraps every response as { success, data: {...} } — the
      // actual tokens/user live one level deeper than axios's response.data.
      const { accessToken, refreshToken, user } = response.data.data;
      if (__DEV__) {
        console.log('[TRACE login] 4. response.data.data exists:', !!response.data.data);
        console.log('[TRACE login] 5. accessToken defined:', typeof accessToken, accessToken != null);
        console.log('[TRACE login] 6. refreshToken defined:', typeof refreshToken, refreshToken != null);
        console.log('[TRACE login] 7. user defined:', typeof user, user != null);
      }

      await persistTokens({ accessToken, refreshToken });
      if (__DEV__) console.log('[TRACE login] 8. SecureStore.setItemAsync succeeded for both tokens');

      await persistUser(user);
      if (__DEV__) console.log('[TRACE login] 9. SecureStore.setItemAsync succeeded for user');

      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
      if (__DEV__) {
        console.log('[TRACE login] 10. Zustand updated. isAuthenticated:', useAuthStore.getState().isAuthenticated);
      }

      return { success: true };
    } catch (error) {
      if (__DEV__) {
        console.log('[TRACE login] CAUGHT ERROR — execution stopped here');
        console.log('[TRACE login] error:', error);
        console.log('[TRACE login] error.response:', error?.response);
        console.log('[TRACE login] error.response?.data:', error?.response?.data);
        console.log('[TRACE login] error.message:', error?.message);
      }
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
      const [accessToken, refreshToken, userRaw] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
      ]);

      if (!refreshToken) {
        set({ isBootstrapping: false, isAuthenticated: false });
        return;
      }

      set({
        accessToken: accessToken ?? null,
        refreshToken,
        user: userRaw ? JSON.parse(userRaw) : null,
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
