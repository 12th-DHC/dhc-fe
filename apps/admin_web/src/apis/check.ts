import { isAxiosError } from "axios";

import { client } from "./client";

import type { RoomCheckRequest, RoomCheckResult } from "../types/Check.types";

type RawRoomCheckResult = Partial<
  Record<
    | "aNotpassReason"
    | "anotpassReason"
    | "aIndNotpassReason"
    | "aindNotpassReason"
    | "bNotpassReason"
    | "bnotpassReason"
    | "bIndNotpassReason"
    | "bindNotpassReason",
    string | null
  >
>;

export const checkRoom = (
  roomNumber: number,
  body: RoomCheckRequest,
): Promise<void> =>
  client.post(`/admin/check/${roomNumber}`, body).then(() => undefined);

export const getRoomCheck = async (
  roomNumber: number,
  date: string,
): Promise<RoomCheckResult | null> => {
  try {
    const { data } = await client.get<RawRoomCheckResult>(
      `/admin/search/${roomNumber}`,
      { params: { date } },
    );
    return {
      aNotpassReason: data.anotpassReason ?? data.aNotpassReason ?? "",
      aIndNotpassReason: data.aindNotpassReason ?? data.aIndNotpassReason ?? "",
      bNotpassReason: data.bnotpassReason ?? data.bNotpassReason ?? "",
      bIndNotpassReason: data.bindNotpassReason ?? data.bIndNotpassReason ?? "",
    };
  } catch (error) {
    if (
      isAxiosError(error) &&
      error.response?.data?.errorCode === "CLEANING_SEARCH_NOT_FOUND"
    ) {
      return null;
    }
    throw error;
  }
};
