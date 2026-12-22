"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAskRepo, useIndexRepo } from "@/hooks/use-rag";
import { useSelectedRepo } from "@/hooks/use-selected-repos";

function AskPanel({ repoId }: { repoId: number }) {
  const [question, setQuestion] = useState("");
  const index = useIndexRepo(repoId);
  const ask = useAskRepo(repoId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    ask.mutate(question.trim());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={() => index.mutate()} disabled={index.isPending}>
          {index.isPending ? "Indexing… this can take a minute" : "Index repository"}
        </Button>
        <p className="text-sm text-muted-foreground">
          {index.data
            ? `Indexed ${index.data.chunks} chunks.`
            : "Index once before asking. Re-index after the code changes."}
        </p>
      </div>
      {index.error && <p role="alert" className="text-sm text-destructive">{index.error.message}</p>}

      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          placeholder="e.g. Where is the JWT created?"
          aria-label="Question about the repository"
        />
        <Button type="submit" className="sm:w-32" disabled={ask.isPending || !question.trim()}>
          {ask.isPending ? "Thinking…" : "Ask"}
        </Button>
      </form>
      {ask.error && <p role="alert" className="text-sm text-destructive">{ask.error.message}</p>}

      {ask.data && (
        <Card>
          <CardHeader><CardTitle>Answer</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="whitespace-pre-wrap text-sm">{ask.data.answer}</p>
            <div>
              <p className="mb-1 text-sm font-medium">Sources</p>
              <ul className="space-y-0.5 font-mono text-xs text-muted-foreground">
                {ask.data.sources.map((s) => (
                  <li key={`${s.path}:${s.start_line}`}>{s.path}:{s.start_line}–{s.end_line}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AskRepoPage() {
  const { repos, repoId, setRepoId } = useSelectedRepo();

  if (repos?.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">Connect a repository to ask questions about its code.</p>
        <Link href="/repos" className="mt-2 inline-block font-medium text-primary underline underline-offset-4">
          Go to repositories
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">Ask a Repo</h1>
        <select
          value={repoId ?? ""}
          onChange={(e) => setRepoId(Number(e.target.value))}
          aria-label="Repository"
          className="rounded-md border bg-card p-2 text-sm"
        >
          {repos?.map((r) => (
            <option key={r.id} value={r.id}>{r.owner}/{r.name}</option>
          ))}
        </select>
      </div>

      {repoId && <AskPanel key={repoId} repoId={repoId} />}
    </div>
  );
}
