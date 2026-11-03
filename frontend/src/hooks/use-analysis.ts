import { useMutation, useQuery } from "@tanstack/react-query";
import { Explanation, type Layer, type Bottleneck } from "@/lib/mock";
import { api } from "@/lib/api";

export function useExplain() {
  return useMutation({ mutationFn: (code: string) => api<Explanation>("/explain", { code }) });
}

export function useArchitecture(repoId?: number) {
  return useQuery({
    queryKey: ["architecture", repoId],
    queryFn: () => api<{ layers: Layer[], bottlenecks: Bottleneck[] }>(`/repos/${repoId}/architecture`),
    enabled: !!repoId
  });
}
