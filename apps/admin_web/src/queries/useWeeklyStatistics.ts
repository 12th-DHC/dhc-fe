import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { getWeeklyStatistics } from "../apis/statistics";
import type { ApiError } from "../types/Auth.types";
import type { Statistics } from "../types/Statistics.types";

export function useWeeklyStatistics(month: number) {
  return useQuery<Statistics, AxiosError<ApiError>>({
    queryKey: ["weeklyStatistics", month],
    queryFn: () => getWeeklyStatistics({ month }),
  });
}
