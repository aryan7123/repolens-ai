import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useSendVerificationEmail() {
  return useMutation({
    mutationFn: ({ code, email }: { code: string; email: string }) =>
      api<{ message: string }>("/email-verification", { code, email }),
  });
}
