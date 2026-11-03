"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelectedRepo } from "@/hooks/use-selected-repos";
import { usePullRequests, useReviewPR } from "@/hooks/use-pull-request";
import FindingList from "@/components/finding-list";

export default function ReviewsPage() {
  const [selected, setSelected] = useState<number>();
  const { repos, repoId, setRepoId } = useSelectedRepo();
  const { data: prs, isLoading, error } = usePullRequests(repoId);
  const review = useReviewPR(repoId);

  const chooseRepo = (id: number) => {
    setRepoId(id);
    setSelected(undefined);
    review.reset();
  };
  
  const choosePR = (number: number) => {
    setSelected(number);
    review.reset();
  };

  if (repos?.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">Connect a repository to review its pull requests.</p>
        <Link href="/repos" className="mt-2 inline-block font-medium text-teal-800 underline underline-offset-4 dark:text-teal-300">
          Go to repositories
        </Link>
      </div>
    );
  }

  const result = review.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">Pull request review</h1>
        <select
          value={repoId ?? ""}
          onChange={(e) => chooseRepo(Number(e.target.value))}
          aria-label="Repository"
          className="rounded-md border bg-card p-2 text-sm"
        >
          {repos?.map((r) => (
            <option key={r.id} value={r.id}>{r.owner}/{r.name}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
      {isLoading && <div className="h-24 animate-pulse rounded-lg bg-muted" />}
      {prs?.length === 0 && <p className="text-muted-foreground">No open pull requests in this repository.</p>}

      <div className="flex flex-wrap gap-2">
        {prs?.map((p) => (
          <button
            key={p.number}
            onClick={() => choosePR(p.number)}
            aria-pressed={p.number === selected}
            className={`rounded-md border px-3 py-2 text-left text-sm ${
              p.number === selected ? "border-teal-800 bg-teal-50 font-medium dark:bg-teal-950" : "bg-card"
            }`}
          >
            #{p.number} {p.title}
            <span className="block text-xs font-normal text-muted-foreground">by {p.author}</span>
          </button>
        ))}
      </div>

      {prs && prs.length > 0 && (
        <Button onClick={() => selected && review.mutate(selected)} disabled={!selected || review.isPending}>
          {review.isPending ? "Reviewing…" : "Review this PR"}
        </Button>
      )}

      {review.error && <p role="alert" className="text-sm text-destructive">{review.error.message}</p>}

      {result && (
        <Card>
          <CardHeader><CardTitle>#{result.number} {result.title}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {result.findings.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No verified findings. The AI didn&apos;t find issues it could point to in the diff.
              </p>
            ) : (
              <FindingList findings={result.findings} />
            )}
            {result.note && <p className="text-sm text-muted-foreground">{result.note}</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
