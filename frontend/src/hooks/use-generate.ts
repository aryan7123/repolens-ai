import { useMutation } from "@tanstack/react-query";
import { mockDocs, type DocType, type TestType, type DebugResult } from "@/lib/mock";
import { api } from "@/lib/api";

// Mock responses for now. Replace each body with api("/tests"), api("/docs"), api("/debug").
const wait = () => new Promise((r) => setTimeout(r, 600));

export function useGenerateTests() {
  return useMutation({
    mutationFn: (code: string) =>
      api<Record<TestType, string>>("/tests", { code }),
  });
}

export function useGenerateDocs() {
  return useMutation({
    mutationFn: async (type: DocType) => (await wait(), mockDocs[type]),
  });
}

export function useDebug() {
  return useMutation({
    mutationFn: async (error: string) => api<DebugResult>("/debug", { error }),
  });
}
