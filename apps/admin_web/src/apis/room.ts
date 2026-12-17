import { client } from "./client";

import type {
  IncompleteRoom,
  RoomEmails,
  RoomStatus,
} from "../types/Room.types";

interface RawRoomStatus {
  roomNumber: number;
  aname?: string | null;
  bname?: string | null;
  aName?: string | null;
  bName?: string | null;
  status: RoomStatus["status"];
  incompleteCount: number;
}

interface RawRoomEmails {
  roomNumber: number;
  aemail?: string | null;
  bemail?: string | null;
  aEmail?: string | null;
  bEmail?: string | null;
}

export const getRoomStatuses = (): Promise<RoomStatus[]> =>
  client.get<RawRoomStatus[]>("/admin/rooms").then((res) =>
    res.data.map((room) => ({
      roomNumber: room.roomNumber,
      aName: room.aname ?? room.aName ?? "",
      bName: room.bname ?? room.bName ?? "",
      status: room.status,
      incompleteCount: room.incompleteCount,
    })),
  );

export const getRoomEmails = (roomNumber: number): Promise<RoomEmails> =>
  client
    .get<RawRoomEmails>(`/admin/rooms/${roomNumber}/emails`)
    .then(({ data }) => ({
      roomNumber: data.roomNumber,
      aEmail: data.aemail ?? data.aEmail ?? null,
      bEmail: data.bemail ?? data.bEmail ?? null,
    }));

export const getIncompleteRooms = (): Promise<IncompleteRoom[]> =>
  client
    .get<{ data: { rooms: IncompleteRoom[] } }>(
      "/admin/statistics/incomplete-rooms",
    )
    .then((res) => res.data.data.rooms);

export const searchRoomNumbers = (prefix: string): Promise<number[]> =>
  client
    .get<{ data: { roomNumbers: number[] } }>("/admin/statistics/rooms", {
      params: { prefix },
    })
    .then((res) => res.data.data.roomNumbers);
