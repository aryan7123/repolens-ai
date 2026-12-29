import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";

export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: () => api<Me>("/me") });
}

export function useUpdateName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => api<Me>("/me", { name }, "PATCH"),
    onSuccess: (me) => queryClient.setQueryData(["me"], me),
  });
}

// POST /me/password
export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { current_password: string; new_password: string }) =>
      api<{ message: string }>("/me/password", body),
  });
}

// DELETE /me
export function useDeleteAccount() {
  return useMutation({
    mutationFn: () => api<{ message: string }>("/me", undefined, "DELETE"),
  });
}
