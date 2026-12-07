import axios from "axios";

export const ADMIN_TOKEN_KEY =
  "mission_khaki_admin_token";

export const AUTH_EXPIRED_EVENT =
  "mission-khaki:admin-auth-expired";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

// ========================================
// REQUEST INTERCEPTOR
// ========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(
      ADMIN_TOKEN_KEY
    );

    if (
      token &&
      config.url !== "/auth/login"
    ) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// ========================================
// RESPONSE INTERCEPTOR
// ========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    const isLoginRequest =
      error.config?.url === "/auth/login";

    const currentToken =
      localStorage.getItem(ADMIN_TOKEN_KEY);

    const requestToken =
      error.config?.headers?.Authorization;

    if (
      status === 401 &&
      !isLoginRequest &&
      currentToken &&
      requestToken === `Bearer ${currentToken}`
    ) {
      localStorage.removeItem(
        ADMIN_TOKEN_KEY
      );

      window.dispatchEvent(
        new Event(AUTH_EXPIRED_EVENT)
      );
    }

    return Promise.reject(error);
  }
);

export const getApiError = (
  error: unknown,
  fallback = "Something went wrong."
): string => {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }

    if (error.code === "ECONNABORTED") {
      return "Request timed out. Please try again.";
    }

    if (!error.response) {
      return "Unable to connect to the server.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

export default api;