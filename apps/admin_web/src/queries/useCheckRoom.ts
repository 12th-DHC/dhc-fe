import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { checkRoom } from "../apis/check";
import type { ApiMessage } from "../types/Auth.types";
import type { RoomCheckRequest } from "../types/Check.types";

export interface CheckRoomVariables {
  roomNumber: number;
  body: RoomCheckRequest;
}

export function useCheckRoom() {
  return useMutation<ApiMessage, AxiosError<ApiMessage>, CheckRoomVariables>({
    mutationFn: ({ roomNumber, body }) => checkRoom(roomNumber, body),
  });
}
