import { client } from "./client";
import type { ApiMessage } from "../types/Auth.types";
import type { RoomCheckRequest } from "../types/Check.types";

export const checkRoom = (
  roomNumber: number,
  body: RoomCheckRequest,
): Promise<ApiMessage> =>
  client
    .post<ApiMessage>(`/admin/check/${roomNumber}`, body)
    .then((res) => res.data);
