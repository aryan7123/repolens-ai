import { api } from "@/lib/api";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { PullRequestItem, PullRequestReview } from "@/lib/types";

export function usePullRequests(repoId?: number) {
  return useQuery({
    queryKey: ["prs", repoId],
    queryFn: () => api<PullRequestItem[]>(`/repos/${repoId}/pulls`),
    enabled: !!repoId,
  });
}

export function useReviewPR(repoId?: number) {
  return useMutation({
    mutationFn: (number: number) => api<PullRequestReview>(`/repos/${repoId}/pulls/${number}/review`, {}),
  });
}
