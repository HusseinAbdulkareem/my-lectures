import axios from "axios";

const AUTH_EXEMPT_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

export const useAxios = () => {
  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api",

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
    (response) => {
      const isExempt = AUTH_EXEMPT_PATHS.some((path) => response.config.url?.includes(path));
      if (response.status === 401 && !isExempt) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/session-expired") {
          window.location.href = "/session-expired";
        }
      }
      return response;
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
