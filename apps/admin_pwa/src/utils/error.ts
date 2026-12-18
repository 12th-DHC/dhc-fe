import { isAxiosError, type AxiosError } from "axios";

import type { ApiError } from "../types/Auth.types";

export function getErrorMessage(error: AxiosError<ApiError> | Error | null): string | null {
  if (!error) return null;

  // 요청 이후 앱에서 직접 던진 에러는 해당 메시지를 그대로 보여준다
  if (!isAxiosError(error)) return error.message;

  const axiosError = error as AxiosError<ApiError>;

  const data = axiosError.response?.data;
  const serverMessage = data?.error?.message ?? data?.message;

  if (serverMessage) {
    return serverMessage;
  }

  if (!axiosError.response) {
    return "서버에 연결할 수 없습니다. 네트워크 상태를 확인해주세요.";
  }

  return "오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
}
