import { client } from "./client";

export interface AlarmRequest {
  date: string;
}

export const sendAlarm = (body: AlarmRequest): Promise<void> =>
  client.post("/admin/alarm", body).then(() => undefined);
