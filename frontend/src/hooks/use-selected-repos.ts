"use client";

import { useState } from "react";
import { useRepos } from "./use-repos";

export function useSelectedRepo() {
  const { data: repos } = useRepos();
  const [repoId, setRepoId] = useState<number>();
  
  return { repos, repoId: repoId ?? repos?.[0]?.id, setRepoId };
}
