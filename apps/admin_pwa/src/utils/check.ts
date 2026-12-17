import { CLEANING_ITEMS, COMMON_ITEMS, IND_ONLY_REASON } from "../constants/cleaning";
import type { RoomCheckResult } from "../types/Check.types";

export type StatusList = boolean[];

export interface RoomStatus {
  A: StatusList;
  B: StatusList;
}

function toStatusList(common: string, ind: string): StatusList {
  const commonCodes = common.split("/");

  return CLEANING_ITEMS.map((_, i) =>
    i < COMMON_ITEMS.length
      ? commonCodes.includes(String(i + 1))
      : ind.trim() !== "",
  );
}

export function toRoomStatus(result: RoomCheckResult | null): RoomStatus {
  return {
    A: toStatusList(
      result?.aNotpassReason ?? "",
      result?.aIndNotpassReason ?? "",
    ),
    B: toStatusList(
      result?.bNotpassReason ?? "",
      result?.bIndNotpassReason ?? "",
    ),
  };
}

function toReason(statuses: StatusList) {
  return statuses.flatMap((checked, i) => (checked ? [i + 1] : [])).join("/");
}

export function toCheckRequest(date: string, { A, B }: RoomStatus) {
  const a = toReason(A.slice(0, COMMON_ITEMS.length));
  const aInd = toReason(A.slice(COMMON_ITEMS.length));
  const b = toReason(B.slice(0, COMMON_ITEMS.length));
  const bInd = toReason(B.slice(COMMON_ITEMS.length));

  return {
    date,
    aPassed: a === "" && aInd === "",
    aNotpassReason: a || (aInd && IND_ONLY_REASON),
    aIndPassed: aInd === "",
    aIndNotpassReason: aInd,
    bPassed: b === "" && bInd === "",
    bNotpassReason: b || (bInd && IND_ONLY_REASON),
    bIndPassed: bInd === "",
    bIndNotpassReason: bInd,
  };
}
