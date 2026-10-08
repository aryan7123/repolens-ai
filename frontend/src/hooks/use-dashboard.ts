import { useQuery } from "@tanstack/react-query";
import { mockFindings, mockHealth } from "@/lib/mock";

// Swap the body for: api<{health: Health[]; findings: Finding[]}>("/repos/123/report")
export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 600)); // fake latency
      return { health: mockHealth, findings: mockFindings };
    },
  });
}
