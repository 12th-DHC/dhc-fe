import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { exportExcel } from "../apis/excel";

import type { ApiMessage } from "../types/Auth.types";
import type { RoomExportRequest } from "../types/RoomExport.types";

export function useExportExcel() {
  return useMutation<void, AxiosError<ApiMessage>, RoomExportRequest>({
    mutationFn: exportExcel,
  });
}
