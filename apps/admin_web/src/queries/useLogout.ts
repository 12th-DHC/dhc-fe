import { useMutation } from "@tanstack/react-query";

import { logout } from "../apis/auth";

export function useLogout(onSettled?: (error: Error | null) => void) {
  return useMutation({
    mutationFn: logout,
    onSettled: (_data, error) => onSettled?.(error),
  });
}
