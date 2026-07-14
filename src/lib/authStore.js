const STORAGE_KEYS = { token: "token", refreshToken: "refreshToken", user: "user" };
const LEGACY_AUTH_KEYS = [
  "remember-me",
  "rememberMe",
  "currentUser",
  "permissions",
  "cachedProfile",
];

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEYS.user);
    return null;
  }
};

let state = {
  token: localStorage.getItem(STORAGE_KEYS.token) || null,
  refreshToken: localStorage.getItem(STORAGE_KEYS.refreshToken) || null,
  user: readStoredUser(),
  sessionExpired: false,
};

const listeners = new Set();

const persist = () => {
  if (state.token) localStorage.setItem(STORAGE_KEYS.token, state.token);
  else localStorage.removeItem(STORAGE_KEYS.token);

  if (state.refreshToken) localStorage.setItem(STORAGE_KEYS.refreshToken, state.refreshToken);
  else localStorage.removeItem(STORAGE_KEYS.refreshToken);

  if (state.user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(state.user));
  else localStorage.removeItem(STORAGE_KEYS.user);
};

const clearPersistedAuthState = () => {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
  LEGACY_AUTH_KEYS.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

const commit = (next) => {
  state = next;
  persist();
  listeners.forEach((listener) => listener());
};

export const authStore = {
  getSnapshot: () => state,
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getToken: () => state.token,
  getRefreshToken: () => state.refreshToken,
  setSession: ({ accessToken, refreshToken, user }) => {
    commit({ token: accessToken, refreshToken, user, sessionExpired: false });
  },
  clear: () => {
    clearPersistedAuthState();
    commit({ token: null, refreshToken: null, user: null, sessionExpired: false });
  },
  expire: () => {
    clearPersistedAuthState();
    commit({ token: null, refreshToken: null, user: null, sessionExpired: true });
  },
};
