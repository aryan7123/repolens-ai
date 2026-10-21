import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useSendResetCodeEmail() {
  return useMutation({ mutationFn: (email: string) => api("/forgot-password", { email }) });
}
