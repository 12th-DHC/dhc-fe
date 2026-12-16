import { useQuery } from "@tanstack/react-query";

import { getRoomStudents } from "../apis/room";

export function useRoomStudents() {
  return useQuery({
    queryKey: ["roomStudents"],
    queryFn: getRoomStudents,
  });
}
