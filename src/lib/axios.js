import axios from "axios";
import { authStore } from "@/lib/authStore";
import { clearAuthenticatedSession } from "@/lib/session";

const AUTH_EXEMPT_PATHS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api";

let refreshPromise = null;

const expireSession = () => {
  clearAuthenticatedSession({ expired: true });
};

const refreshAccessToken = async () => {
  const refreshToken = authStore.getRefreshToken();
  if (!refreshToken) throw new Error("Missing refresh token");

  const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
  if (!data?.success) throw new Error(data?.message || "Token refresh failed");

  if (authStore.getRefreshToken() !== refreshToken) {
    throw new Error("Session ended while token refresh was in progress");
  }

  const auth = data.data;
  authStore.setSession({
    accessToken: auth.accessToken,
    refreshToken: auth.refreshToken,
    user: auth.user,
  });

  return auth.accessToken;
};

export const useAxios = () => {
  const api = axios.create({
    baseURL: API_BASE_URL,

    headers: {
      "Content-Type": "application/json",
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
      const token = authStore.getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error),
  );

  api.interceptors.response.use(
    async (response) => {
      const isExempt = AUTH_EXEMPT_PATHS.some((path) => response.config.url?.includes(path));
      if (response.status !== 401 || isExempt) return response;

      const requestToken = response.config.headers?.Authorization?.replace(/^Bearer\s+/i, "");
      const currentToken = authStore.getToken();
      if (requestToken && currentToken && requestToken !== currentToken) {
        response.config.headers.Authorization = `Bearer ${currentToken}`;
        return api(response.config);
      }

      if (response.data?.message === "Session expired") {
        expireSession();
        throw new Error("Session expired");
      }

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
