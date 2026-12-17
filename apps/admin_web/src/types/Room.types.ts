export type RoomStatus = {
  roomNumber: number;
  aName: string;
  bName: string;
  status: "완료" | "미완료" | "기록 없음";
  incompleteCount: number;
};

export type RoomEmails = {
  roomNumber: number;
  aEmail: string | null;
  bEmail: string | null;
};

export type IncompleteRoom = {
  roomNumber: number;
  students: string[];
  incompleteCount: number;
};
