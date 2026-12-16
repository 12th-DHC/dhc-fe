import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { getRoomStatuses } from "../apis/room";

import type { ApiError } from "../types/Auth.types";
import type { RoomStatus } from "../types/Room.types";

export function useRoomStatuses() {
  return useQuery<RoomStatus[], AxiosError<ApiError>>({
    queryKey: ["roomStatuses"],
    queryFn: getRoomStatuses,
  });
}
