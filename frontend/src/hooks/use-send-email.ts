import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useSendEmail() {
  return useMutation({ mutationFn: (email: string) => api("/forgot-password", { email }) });
}
