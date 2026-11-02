"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import CodeBlock from "@/components/code-block";
import { useGenerateDocs } from "@/hooks/use-generate";
import { useRepos } from "@/hooks/use-repos";
import { docTypes, type DocType } from "@/lib/mock";

export default function DocsPage() {
  const [type, setType] = useState<DocType>("README");
  const generate = useGenerateDocs();

  const { data: repos } = useRepos();
  const [repoId, setRepoId] = useState<number>();
  const selected = repoId ?? repos?.[0]?.id;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Generate documentation</h1>

      {repos && repos.length > 0 && (
        <select
          value={selected ?? ""}
          onChange={(e) => setRepoId(Number(e.target.value))}
          aria-label="Repository"
          className="rounded-md border bg-card p-2 text-sm"
        >
          {repos?.map((r) => <option key={r.id} value={r.id}>{r.owner}/{r.name}</option>)}
        </select>
      )}

      <div className="flex flex-wrap gap-2">
        {docTypes.map((t) => (
          <button key={t} onClick={() => setType(t)}
            className={`rounded-md border px-3 py-1.5 text-sm ${t === type ? "border-teal-800 bg-teal-50 dark:bg-teal-950 font-medium" : "bg-card"}`}>
            {t}
          </button>
        ))}
      </div>

      <Button
        onClick={() => selected && generate.mutate({ repoId: selected, type })}
        disabled={generate.isPending || !selected}
      >
        {generate.isPending ? "Generating…" : `Generate ${type}`}
      </Button>

      {generate.data && <CodeBlock text={generate.data} />}
    </div>
  );
}
