import { useMutation, useQuery } from "@tanstack/react-query";
import { Explanation, type Layer, type Bottleneck, mockPRs } from "@/lib/mock";
import { api } from "@/lib/api";

// Each hook returns mock data for now. Replace the body with api("/your/endpoint") later.
const wait = () => new Promise((r) => setTimeout(r, 600));

export function usePullRequests() {
  return useQuery({ queryKey: ["prs"], queryFn: async () => (await wait(), mockPRs) });
}

export function useExplain() {
  // Mutation because the user triggers it with a button, and it sends their code.
  return useMutation({ mutationFn: (code: string) => api<Explanation>("/explain", { code }) });
}

export function useArchitecture(repoId?: number) {
  return useQuery({
    queryKey: ["architecture", repoId],
    queryFn: () => api<{ layers: Layer[], bottlenecks: Bottleneck[] }>(`/repos/${repoId}/architecture`),
    enabled: !!repoId
  });
}
