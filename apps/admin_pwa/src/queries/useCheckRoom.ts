import { useMutation, useQueryClient } from "@tanstack/react-query";

import { checkRoom } from "../apis/check";

import type { RoomCheckRequest } from "../types/Check.types";

export function useCheckRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "checkRoom" },
    mutationFn: ({
      roomNumber,
      body,
    }: {
      roomNumber: number;
      body: RoomCheckRequest;
    }) => checkRoom(roomNumber, body),
    onMutate: ({ roomNumber, body }) =>
      queryClient.cancelQueries({
        queryKey: ["roomCheck", roomNumber, body.date],
      }),
    onSuccess: async (_, { roomNumber, body }) => {
      await queryClient.cancelQueries({ queryKey: ["roomCheck", roomNumber, body.date] });
      queryClient.setQueryData(["roomCheck", roomNumber, body.date], body);
    },
  });
}
