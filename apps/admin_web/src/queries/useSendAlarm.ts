import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { sendAlarm, type AlarmRequest } from "../apis/alarm";

import type { ApiError } from "../types/Auth.types";

export function useSendAlarm() {
  return useMutation<void, AxiosError<ApiError>, AlarmRequest>({
    mutationFn: sendAlarm,
  });
}
