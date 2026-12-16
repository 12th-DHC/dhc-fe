import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { getIncompleteRooms } from "../apis/room";

import type { ApiError } from "../types/Auth.types";
import type { IncompleteRoom } from "../types/Room.types";

export function useIncompleteRooms() {
  return useQuery<IncompleteRoom[], AxiosError<ApiError>>({
    queryKey: ["incompleteRooms"],
    queryFn: getIncompleteRooms,
  });
}
