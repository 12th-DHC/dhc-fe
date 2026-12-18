import { isAxiosError } from "axios";

import { certificatedApi, unwrapResponse } from "./baseApi";

export type Area = "A" | "B";

export type UserInfoResponse = {
  roomNumber: number;
  aname: string;
  bname: string;
  aemail: string;
  bemail: string;
};

type RawUserInfoResponse = {
  roomNumber: number;
  aname?: string;
  bname?: string;
  aemail?: string;
  bemail?: string;
  aName?: string | null;
  bName?: string | null;
  aEmail?: string | null;
  bEmail?: string | null;
};

export type CleaningSearchResponse = {
  date: string;
  apassed: boolean;
  anotpassReason: string | null;
  aindPassed: boolean;
  aindNotpassReason: string | null;
  bpassed: boolean;
  bnotpassReason: string | null;
  bindPassed: boolean;
  bindNotpassReason: string | null;
};

type RawCleaningSearchResponse = {
  date: string;
  apassed?: boolean;
  anotpassReason?: string | null;
  aindPassed?: boolean;
  aindNotpassReason?: string | null;
  bpassed?: boolean;
  bnotpassReason?: string | null;
  bindPassed?: boolean;
  bindNotpassReason?: string | null;
  aPassed?: boolean;
  aNotpassReason?: string | null;
  aIndPassed?: boolean;
  aIndNotpassReason?: string | null;
  bPassed?: boolean;
  bNotpassReason?: string | null;
  bIndPassed?: boolean;
  bIndNotpassReason?: string | null;
};

const normalizeCleaningSearch = (raw: RawCleaningSearchResponse): CleaningSearchResponse => ({
  date: raw.date,
  apassed: raw.apassed ?? raw.aPassed ?? false,
  anotpassReason: raw.anotpassReason ?? raw.aNotpassReason ?? null,
  aindPassed: raw.aindPassed ?? raw.aIndPassed ?? false,
  aindNotpassReason: raw.aindNotpassReason ?? raw.aIndNotpassReason ?? null,
  bpassed: raw.bpassed ?? raw.bPassed ?? false,
  bnotpassReason: raw.bnotpassReason ?? raw.bNotpassReason ?? null,
  bindPassed: raw.bindPassed ?? raw.bIndPassed ?? false,
  bindNotpassReason: raw.bindNotpassReason ?? raw.bIndNotpassReason ?? null,
});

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

const normalizeUserInfo = (raw: RawUserInfoResponse): UserInfoResponse => ({
  roomNumber: raw.roomNumber,
  aname: raw.aname ?? raw.aName ?? "",
  bname: raw.bname ?? raw.bName ?? "",
  aemail: raw.aemail ?? raw.aEmail ?? "",
  bemail: raw.bemail ?? raw.bEmail ?? "",
});

export const getUserInfo = async (): Promise<UserInfoResponse> => {
  const response = await certificatedApi.get<RawUserInfoResponse | { data: RawUserInfoResponse }>(
    "/users/info"
  );
  return normalizeUserInfo(unwrapResponse<RawUserInfoResponse>(response.data));
};

export const getCleaningSearch = async (
  date: string
): Promise<CleaningSearchResponse | null> => {
  try {
    const response = await certificatedApi.get<
      RawCleaningSearchResponse | { data: RawCleaningSearchResponse }
    >("/users/search", { params: { date } });
    return normalizeCleaningSearch(unwrapResponse<RawCleaningSearchResponse>(response.data));
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const getWeeklyStatistics = async (
  body: StatisticsRequest
): Promise<WeeklyUserStatisticsResponse[]> => {
  const response = await certificatedApi.post<
    WeeklyUserStatisticsResponse[] | { data: WeeklyUserStatisticsResponse[] }
  >("/users/statistics/weekly", body);
  return unwrapResponse<WeeklyUserStatisticsResponse[]>(response.data) ?? [];
};

export const changePassword = async (
  body: PasswordChangeRequest
): Promise<PasswordChangeResponse> => {
  const response = await certificatedApi.patch<
    PasswordChangeResponse | { data: PasswordChangeResponse }
  >("/users/password", body);
  return unwrapResponse<PasswordChangeResponse>(response.data);
};

export const registerName = async (body: NameRegisterRequest): Promise<string> => {
  const response = await certificatedApi.patch<string | { data: string }>(
    "/users/name",
    body
  );
  const data = unwrapResponse<string>(response.data);
  return typeof data === "string" ? data : "";
};

export const registerEmail = async (
  body: EmailRegisterRequest
): Promise<string> => {
  const response = await certificatedApi.patch<string | { data: string }>(
    "/users/email",
    body
  );
  const data = unwrapResponse<string>(response.data);
  return typeof data === "string" ? data : "";
};
