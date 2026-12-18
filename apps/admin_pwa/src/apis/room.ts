import { client } from "./client";

export interface RoomStudents {
  roomNumber: number;
  aName: string;
  bName: string;
}

interface RawRoom {
  roomNumber: number;
  aname?: string | null;
  bname?: string | null;
  aName?: string | null;
  bName?: string | null;
}

export const getRoomStudents = (): Promise<RoomStudents[]> =>
  client.get<RawRoom[]>("/admin/rooms").then((res) =>
    res.data.map((room) => ({
      roomNumber: room.roomNumber,
      aName: room.aname ?? room.aName ?? "",
      bName: room.bname ?? room.bName ?? "",
    })),
  );
