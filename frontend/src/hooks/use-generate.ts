import { useMutation } from "@tanstack/react-query";
import { type DocType, type TestType, type DebugResult } from "@/lib/mock";
import { api } from "@/lib/api";

export function useGenerateTests() {
  return useMutation({
    mutationFn: (code: string) =>
      api<Record<TestType, string>>("/tests", { code }),
  });
}

export function useGenerateDocs() {
  return useMutation({
    mutationFn: async ({ repoId, type }: { repoId: number; type: DocType }) =>
      (
        await api<{ content: string }>("/docs", {
          repo_id: repoId,
          doc_type: type,
        })
      ).content,
  });
}

export function useDebug() {
  return useMutation({
    mutationFn: async (error: string) => api<DebugResult>("/debug", { error }),
  });
}
