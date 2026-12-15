import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { sendAlarm, type AlarmRequest } from "../apis/alarm";
import type { ApiMessage } from "../types/Auth.types";

export function useSendAlarm() {
  return useMutation<ApiMessage, AxiosError<ApiMessage>, AlarmRequest>({
    mutationFn: sendAlarm,
  });
}
