import { useQuery } from "@tanstack/react-query";

import { getRoomCheck } from "../apis/check";

export function useRoomCheck(roomNumber: number, date: string) {
  return useQuery({
    queryKey: ["roomCheck", roomNumber, date],
    queryFn: () => getRoomCheck(roomNumber, date),
    enabled: roomNumber > 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: 5000,
  });
}
