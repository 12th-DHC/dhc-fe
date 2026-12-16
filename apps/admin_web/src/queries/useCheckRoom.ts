import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { checkRoom } from "../apis/check";

import type { ApiError } from "../types/Auth.types";
import type { RoomCheckRequest } from "../types/Check.types";

export interface CheckRoomVariables {
  roomNumber: number;
  body: RoomCheckRequest;
}

export function useCheckRoom() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<ApiError>, CheckRoomVariables>({
    mutationFn: ({ roomNumber, body }) => checkRoom(roomNumber, body),
    onSuccess: async (_, { roomNumber, body }) => {
      await queryClient.cancelQueries({ queryKey: ["roomCheck", roomNumber, body.date] });
      queryClient.setQueryData(["roomCheck", roomNumber, body.date], body);
      for (const key of [
        "todayStatistics",
        "weeklyStatistics",
        "roomStatuses",
        "incompleteRooms",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
  });
}
