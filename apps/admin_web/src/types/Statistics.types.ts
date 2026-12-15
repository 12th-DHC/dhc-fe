export interface Statistics {
  userCount: number;
  passedCount: number;
  indPassedCount: number;
}

export interface TodayStatistics extends Statistics {
  checkedCount: number;
}

export interface MonthlyStatisticsRequest {
  month: number;
}

export interface StatisticsResponse<T> {
  status: number;
  data: T;
  message: string;
}
