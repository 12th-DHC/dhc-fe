import { client } from "./client";
import type {
  MonthlyStatisticsRequest,
  Statistics,
  StatisticsResponse,
  TodayStatistics,
} from "../types/Statistics.types";

const unwrapStatistics = <T extends Statistics>(
  body: StatisticsResponse<T> | T,
): T => {
  const stats = "data" in body ? body.data : body;

  if (typeof stats?.userCount !== "number") {
    throw new Error("통계를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
  }
  return stats;
};

export const getTodayStatistics = (): Promise<TodayStatistics> =>
  client
    .get<StatisticsResponse<TodayStatistics> | TodayStatistics>(
      "/admin/statistics/today",
    )
    .then((res) => unwrapStatistics(res.data));

export const getWeeklyStatistics = (
  params: MonthlyStatisticsRequest,
): Promise<Statistics> =>
  client
    .post<StatisticsResponse<Statistics> | Statistics>(
      "/admin/statistics/weekly",
      params,
    )
    .then((res) => unwrapStatistics(res.data));
