import { useMutation } from "@tanstack/react-query";
import { logout } from "../apis/auth";

export function useLogout(onSettled?: () => void) {
  return useMutation({
    mutationFn: logout,
    onSettled,
  });
}
