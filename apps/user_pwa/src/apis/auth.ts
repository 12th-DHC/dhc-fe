import { create } from "zustand";

import {
  certificatedApi,
  api,
  deleteAuthTokens,
  getAccessToken,
  unwrapResponse,
} from "./baseApi";

export type UserLoginRequest = {
  roomNumber: number;
  roomPassword: string;
};

export type LoginResponse = {
  status: number;
  message: string;
  accessToken: string;
  refreshToken: string;
};

export type RefreshTokenResponse = {
  accessToken: string;
};

interface AuthStore {
  isLoggedIn: boolean;
  login: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()((set) => ({
  isLoggedIn: !!getAccessToken(),

  login: () => set({ isLoggedIn: true }),

  logout: async () => {
    try {
      await certificatedApi.post("/auth/users/logout");
    } finally {
      deleteAuthTokens();
      set({ isLoggedIn: false });
    }
  },
}));

export const userLogin = async (
  roomNumber: number,
  roomPassword: string
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse | { data: LoginResponse }>(
    "/auth/users/login",
    {
      roomNumber,
      roomPassword,
    }
  );

  return unwrapResponse<LoginResponse>(response.data);
};
