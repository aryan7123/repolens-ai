import { useMutation, useQuery } from "@tanstack/react-query";
import { mockBottlenecks, mockExplanation, mockLayers, mockPRs } from "@/lib/mock";

// Each hook returns mock data for now. Replace the body with api("/your/endpoint") later.
const wait = () => new Promise((r) => setTimeout(r, 600));

export function usePullRequests() {
  return useQuery({ queryKey: ["prs"], queryFn: async () => (await wait(), mockPRs) });
}

export function useExplain() {
  // Mutation because the user triggers it with a button, and it sends their code.
  return useMutation({ mutationFn: async (code: string) => (await wait(), mockExplanation) });
}

export function useArchitecture() {
  return useQuery({
    queryKey: ["architecture"],
    queryFn: async () => (await wait(), { layers: mockLayers, bottlenecks: mockBottlenecks }),
  });
}
