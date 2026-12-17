import { client } from "./client";

export interface ResetLogRequest {
  adminPassword: string;
}

export const resetLog = (body: ResetLogRequest): Promise<void> =>
  client.post("/admin/reset", body).then(() => undefined);
