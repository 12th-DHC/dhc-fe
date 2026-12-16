import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { getRoomCheck } from "../apis/check";

import type { ApiError } from "../types/Auth.types";
import type { RoomCheckResult } from "../types/Check.types";

export function useRoomCheck(roomNumber: number, date: string) {
  return useQuery<RoomCheckResult | null, AxiosError<ApiError>>({
    queryKey: ["roomCheck", roomNumber, date],
    queryFn: () => getRoomCheck(roomNumber, date),
    refetchOnWindowFocus: "always",
    refetchInterval: 5000,
  });
}
