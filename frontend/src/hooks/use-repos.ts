import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Repo, Report, HistoryPoint } from "@/lib/types";

// GET /repos
export function useRepos() {
  return useQuery({
    queryKey: ["repos"],
    queryFn: () => api<Repo[]>("/repos"),
  });
}

// POST /repos
export function useAddRepo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (url: string) => api<Repo>("/repos", { url }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["repos"] }),
  });
}

// GET /repos/{id}/report  (report is null until the first analysis)
export function useReport(repoId: number) {
  return useQuery({
    queryKey: ["report", repoId],
    queryFn: () =>
      api<{ repo: Repo; report: Report | null }>(`/repos/${repoId}/report`),
  });
}

// POST /repos/{id}/analyze
export function useAnalyze(repoId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<Report>(`/repos/${repoId}/analyze`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["report", repoId] });
      queryClient.invalidateQueries({ queryKey: ["history", repoId] });
    },
  });
}

// POST /repos/{id}/history
export function useHistory(repoId: number) {
  return useQuery({
    queryKey: ["history", repoId],
    queryFn: () => api<HistoryPoint[]>(`/repos/${repoId}/history`),
  });
}
