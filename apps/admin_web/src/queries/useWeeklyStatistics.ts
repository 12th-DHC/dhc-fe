import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { getWeeklyStatistics } from "../apis/statistics";

import type { ApiError } from "../types/Auth.types";
import type {
  Statistics,
  WeeklyStatisticsRequest,
} from "../types/Statistics.types";

export function useWeeklyStatistics(params: WeeklyStatisticsRequest) {
  return useQuery<Statistics, AxiosError<ApiError>>({
    queryKey: ["weeklyStatistics", params.year, params.month, params.week],
    queryFn: () => getWeeklyStatistics(params),
  });
}
