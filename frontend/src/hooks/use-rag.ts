import { useMutation } from "@tanstack/react-query";
import { Answer } from "@/lib/types";
import { api } from "@/lib/api";

export function useIndexRepo(repoId: number) {
  return useMutation({
    mutationFn: () => api<{ chunks: number }>(`/repos/${repoId}/index`, {}),
  });
}

export function useAskRepo(repoId: number) {
  return useMutation({
    mutationFn: (question: string) => api<Answer>(`/repos/${repoId}/ask`, { question }),
  });
}
