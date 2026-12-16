import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { searchRoomNumbers } from "../apis/room";

import type { ApiError } from "../types/Auth.types";

export function useRoomSearch(prefix: string) {
  return useQuery<number[], AxiosError<ApiError>>({
    queryKey: ["roomSearch", prefix],
    queryFn: () => searchRoomNumbers(prefix),
    enabled: /^[0-9]+$/.test(prefix),
  });
}
