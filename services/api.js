import axios from 'axios';

export const MOCK_LATENCY_MS = 400;

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function mockResponse(data, delay = MOCK_LATENCY_MS) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay);
  });
}

// Auth endpoints never carry (or need) an Authorization header, and a 401
// from one of them means "bad credentials" / "dead session" — never treated
// as "access token expired, please refresh".
const NO_AUTH_HEADER_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

function matchesPath(url, paths) {
  return typeof url === 'string' && paths.some((path) => url.includes(path));
}

// The auth store configures these once it exists (see store/authStore.js).
// Kept decoupled from authStore here so this module has no circular import
// and stays reusable by any consumer, auth-related or not.
let authHooks = {
  getAccessToken: () => null,
  refreshSession: async () => {
    throw new Error('Auth interceptors not configured yet');
  },
  onSessionExpired: () => {},
};

export function configureAuthInterceptors(hooks) {
  authHooks = { ...authHooks, ...hooks };
}

apiClient.interceptors.request.use((config) => {
  const accessToken = authHooks.getAccessToken();
  if (accessToken && !matchesPath(config.url, NO_AUTH_HEADER_PATHS)) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Ensures concurrent 401s only trigger a single /auth/refresh call — every
// request that arrives while one is already in flight awaits the same
// promise instead of starting its own, which is what would otherwise cause
// a refresh loop under parallel requests.
let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const status = response?.status;
    const isRefreshCall = matchesPath(config?.url, ['/auth/refresh']);

    if (status !== 401 || !config || config._retry || isRefreshCall) {
      if (status === 401 && isRefreshCall) {
        authHooks.onSessionExpired();
      }
      return Promise.reject(error);
    }

    config._retry = true;

    if (!refreshPromise) {
      refreshPromise = authHooks
        .refreshSession()
        .catch((refreshError) => {
          authHooks.onSessionExpired();
          throw refreshError;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    try {
      const newAccessToken = await refreshPromise;
      config.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(config);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

// Returns the backend's own validation/error message verbatim, trying the
// common response shapes in order. Returns null (never a fallback string)
// when nothing usable is present, so callers can apply their own localized
// fallback only for genuine network/unknown failures.
export function getBackendErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return null;
  if (typeof data === 'string' && data.trim()) return data;
  // Field-level detail (e.g. { message: "Validation error", errors: [...] })
  // is more useful than the generic wrapper message, so it's checked first.
  if (Array.isArray(data.errors) && data.errors.length) {
    const first = data.errors[0];
    if (typeof first === 'string' && first.trim()) return first;
    if (first?.message) return first.message;
  }
  if (typeof data.message === 'string' && data.message.trim()) return data.message;
  if (typeof data.error === 'string' && data.error.trim()) return data.error;
  return null;
}

export default apiClient;
