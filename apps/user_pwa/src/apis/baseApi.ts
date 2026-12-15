import axios, { AxiosError } from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://dhc-stag.dsmhs.kr";
const ACCESS_TOKEN_KEY = "dhc-accessToken";
const REFRESH_TOKEN_KEY = "dhc-refreshToken";

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const setAuthTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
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

const redirectToLogin = () => {
  deleteAuthTokens();
  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
};

certificatedApi.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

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
      const newAccessToken = response.data?.accessToken ?? response.data?.data?.accessToken;

      if (!newAccessToken) {
        redirectToLogin();
        return Promise.reject(error);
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
    const data = error.response?.data as { message?: string; error?: { message?: string } } | undefined;
    throw new Error(data?.error?.message || data?.message || error.message);
  }
  throw error;
};
