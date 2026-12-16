import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { resetLog, type ResetLogRequest } from "../apis/reset";

import type { ApiError } from "../types/Auth.types";

export function useResetLog(onSuccess?: () => void) {
  return useMutation<void, AxiosError<ApiError>, ResetLogRequest>({
    mutationFn: resetLog,
    onSuccess,
  });
}
