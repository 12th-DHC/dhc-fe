import { client } from "./client";
import type { ApiMessage } from "../types/Auth.types";

export interface AlarmRequest {
  date: string;
}

export const sendAlarm = (body: AlarmRequest): Promise<ApiMessage> =>
  client.post<ApiMessage>("/admin/alarm", body).then((res) => res.data);
