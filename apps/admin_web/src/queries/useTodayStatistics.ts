import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { getTodayStatistics } from "../apis/statistics";

import type { ApiError } from "../types/Auth.types";
import type { TodayStatistics } from "../types/Statistics.types";

export function useTodayStatistics() {
  return useQuery<TodayStatistics, AxiosError<ApiError>>({
    queryKey: ["todayStatistics"],
    queryFn: getTodayStatistics,
  });
}
