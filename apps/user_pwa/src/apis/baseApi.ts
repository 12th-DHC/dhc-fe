import axios, { AxiosError } from "axios";

export type ApiErrorBody = {
  success?: boolean;
  error?: {
    code?: string;
    message?: string;
    detail?: unknown;
  };
  message?: string;
};

type ApiEnvelope<T> = {
  success?: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    detail?: unknown;
  };
};

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://dhc-stag.dsmhs.kr";
const ACCESS_TOKEN_KEY = "dhc-accessToken";
const REFRESH_TOKEN_KEY = "dhc-refreshToken";

export const unwrapResponse = <T>(payload: T | ApiEnvelope<T>): T => {
  if (payload && typeof payload === "object" && "data" in (payload as object)) {
    const maybe = payload as ApiEnvelope<T>;
    if ("data" in maybe) {
      return maybe.data as T;
    }
  }
  return payload as T;
};

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const cleanToken = (value: string | null) => {
  if (!value || value === "undefined" || value === "null") return null;
  return value;
};

export const getAccessToken = () => cleanToken(localStorage.getItem(ACCESS_TOKEN_KEY));
export const getRefreshToken = () => cleanToken(localStorage.getItem(REFRESH_TOKEN_KEY));

export const setAuthTokens = (accessToken: string, refreshToken: string) => {
  if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const deleteAuthTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const certificatedApi = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

certificatedApi.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

const redirectToLogin = () => {
  deleteAuthTokens();
  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
};

certificatedApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    if (status !== 401 && status !== 403) {
      return Promise.reject(error);
    }

    if (!originalRequest || originalRequest._retry || originalRequest.url === "/auth/refresh") {
      redirectToLogin();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        redirectToLogin();
        return Promise.reject(error);
      }

      const response = await api.post("/auth/refresh", { refreshToken });
      const payload = unwrapResponse<{ accessToken?: string }>(response.data);
      const newAccessToken = payload.accessToken;

      if (!newAccessToken) {
        throw new Error("No access token in refresh response");
      }

      localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return certificatedApi(originalRequest);
    } catch (refreshError) {
      redirectToLogin();
      return Promise.reject(refreshError);
    }
  }
);

export const handleApiError = (error: unknown): never => {
  if (error instanceof AxiosError) {
    throw new Error(getApiErrorMessage(error, error.message));
  }
  throw error;
};
