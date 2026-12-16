export interface RoomCheckRequest {
  date: string;
  aPassed: boolean;
  aNotpassReason: string;
  aIndPassed: boolean;
  aIndNotpassReason: string;
  bPassed: boolean;
  bNotpassReason: string;
  bIndPassed: boolean;
  bIndNotpassReason: string;
}

export type RoomCheckResult = Pick<
  RoomCheckRequest,
  | "aNotpassReason"
  | "aIndNotpassReason"
  | "bNotpassReason"
  | "bIndNotpassReason"
>;
