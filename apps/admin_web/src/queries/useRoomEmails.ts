import { useQueries } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { getRoomEmails } from "../apis/room";
import { useRoomStatuses } from "./useRoomStatuses";

import type { ApiError } from "../types/Auth.types";
import type { RoomEmail } from "../types/RoomEmail.types";

export function useRoomEmails() {
  const rooms = useRoomStatuses();
  const emails = useQueries({
    queries: (rooms.data ?? []).map((room) => ({
      queryKey: ["roomEmails", room.roomNumber],
      queryFn: () => getRoomEmails(room.roomNumber),
    })),
  });

  const data: RoomEmail[] = (rooms.data ?? []).flatMap((room, index) => {
    const email = emails[index]?.data;
    if (!email?.aEmail && !email?.bEmail) return [];

    return [
      {
        room: `${room.roomNumber}호`,
        studentA: { name: room.aName || "-", email: email.aEmail },
        studentB: { name: room.bName || "-", email: email.bEmail },
      },
    ];
  });

  const emailError = emails.find((query) => query.error)?.error;

  return {
    data,
    isLoading: rooms.isLoading || emails.some((query) => query.isLoading),
    error: rooms.error ?? (emailError as AxiosError<ApiError> | undefined) ?? null,
  };
}
