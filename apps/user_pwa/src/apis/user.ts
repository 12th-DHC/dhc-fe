import { certificatedApi } from "./baseApi";
import { isAxiosError } from "axios";

export type Area = "A" | "B";

export type UserInfoResponse = {
  roomNumber: number;
  aname: string;
  bname: string;
  aemail: string;
  bemail: string;
};

export type CleaningSearchResponse = {
  date: string;
  apassed: boolean;
  anotpassReason: string;
  aindPassed: boolean;
  aindNotpassReason: string;
  bpassed: boolean;
  bnotpassReason: string;
  bindPassed: boolean;
  bindNotpassReason: string;
};

export type WeeklyUserStatisticsResponse = {
  week: number;
  incompleteCount: number;
};

export type StatisticsRequest = {
  year: number;
  month: number;
  week: number;
};

export type PasswordChangeRequest = {
  roomNumber: number;
  currentPassword: string;
  newPassword: string;
};

export type PasswordChangeResponse = {
  message: string;
};

export type NameRegisterRequest = {
  area: Area;
  name: string;
};

export type EmailRegisterRequest = {
  area: Area;
  email: string;
};

export const getUserInfo = async (): Promise<UserInfoResponse> => {
  const response = await certificatedApi.get<UserInfoResponse>("/users/info");
  return response.data;
};

export const getCleaningSearch = async (
  date: string
): Promise<CleaningSearchResponse | null> => {
  try {
    const response = await certificatedApi.get<CleaningSearchResponse>(
      "/users/search",
      { params: { date } }
    );
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    return null;
  }
};

export const getWeeklyStatistics = async (
  body: StatisticsRequest
): Promise<WeeklyUserStatisticsResponse[]> => {
  const response = await certificatedApi.post<WeeklyUserStatisticsResponse[]>(
    "/users/statistics/weekly",
    body
  );
  return response.data;
};

export const changePassword = async (
  body: PasswordChangeRequest
): Promise<PasswordChangeResponse> => {
  const response = await certificatedApi.patch<PasswordChangeResponse>(
    "/users/password",
    body
  );
  return response.data;
};

export const registerName = async (body: NameRegisterRequest): Promise<string> => {
  const response = await certificatedApi.patch<string>("/users/name", body);
  return response.data;
};

export const registerEmail = async (
  body: EmailRegisterRequest
): Promise<string> => {
  const response = await certificatedApi.patch<string>("/users/email", body);
  return response.data;
};
