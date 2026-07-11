import axios from "axios";

const AUTH_EXEMPT_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api";

export const AUTH_TOKENS_UPDATED_EVENT = "dashboard:auth-tokens-updated";
export const SESSION_EXPIRED_EVENT = "dashboard:session-expired";

let refreshPromise = null;
let sessionExpirationStarted = false;

const expireSession = () => {
  if (sessionExpirationStarted) return;
  sessionExpirationStarted = true;
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));

  if (window.location.pathname !== "/session-expired") {
    window.location.href = "/session-expired";
  }
};

const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) throw new Error("Missing refresh token");

  const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
  if (!data?.success) throw new Error(data?.message || "Token refresh failed");

  const auth = data.data;
  localStorage.setItem("token", auth.accessToken);
  localStorage.setItem("refreshToken", auth.refreshToken);
  localStorage.setItem("user", JSON.stringify(auth.user));
  window.dispatchEvent(new CustomEvent(AUTH_TOKENS_UPDATED_EVENT, { detail: auth }));
  sessionExpirationStarted = false;

  return auth.accessToken;
};

export const useAxios = () => {
  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: API_BASE_URL,

    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    validateStatus: function (status) {
      return (
        (status >= 200 && status < 300) ||
        status === 400 ||
        status === 401 ||
        status === 403 ||
        status === 404 ||
        status === 500
      );
    },
  });

  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error),
  );

  api.interceptors.response.use(
    async (response) => {
      const isExempt = AUTH_EXEMPT_PATHS.some((path) => response.config.url?.includes(path));
      if (response.status !== 401 || isExempt) return response;

      const originalRequest = response.config;
      if (originalRequest._retry) {
        throw new Error(response.data?.message || "Session expired");
      }

      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken()
            .catch((error) => {
              expireSession();
              throw error;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const accessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (error) {
        expireSession();
        throw error;
      }
    },
    (error) => Promise.reject(error),
  );

  return api;
};

export const resetSessionExpiration = () => {
  sessionExpirationStarted = false;
};

export async function request(api, { method = "get", url, params, data }) {
  const response = await api.request({ method, url, params, data });
  const body = response.data;

  if (!body?.success) {
    const error = new Error(body?.errors?.[0] || body?.message || "حدث خطأ غير متوقع");
    error.status = body?.statusCode ?? response.status;
    error.errors = body?.errors;
    throw error;
  }

  return { data: body.data, meta: body.meta };
}
