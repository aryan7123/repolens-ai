import { useMutation } from "@tanstack/react-query";
import { mockDebug, mockDocs, mockTests, type DocType } from "@/lib/mock";

// Mock responses for now. Replace each body with api("/tests"), api("/docs"), api("/debug").
const wait = () => new Promise((r) => setTimeout(r, 600));

export function useGenerateTests() {
  return useMutation({ mutationFn: async (code: string) => (await wait(), mockTests) });
}

export function useGenerateDocs() {
  return useMutation({ mutationFn: async (type: DocType) => (await wait(), mockDocs[type]) });
}

export function useDebug() {
  return useMutation({ mutationFn: async (error: string) => (await wait(), mockDebug) });
}
