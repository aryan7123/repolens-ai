"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FindingList from "@/components/finding-list";
import { usePullRequests } from "@/hooks/use-analysis";

export default function ReviewsPage() {
  const { data: prs, isLoading } = usePullRequests();
  const [selected, setSelected] = useState(42);
  const pr = prs?.find((p) => p.number === selected);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Pull request review</h1>

      <div className="flex flex-wrap gap-2">
        {prs?.map((p) => (
          <button key={p.number} onClick={() => setSelected(p.number)}
            className={`rounded-md border px-3 py-2 text-sm ${p.number === selected ? "border-teal-800 bg-teal-50 dark:bg-teal-950 font-medium" : "bg-card"}`}>
            #{p.number} {p.title}
          </button>
        ))}
      </div>

      {isLoading && <div className="h-40 animate-pulse rounded-lg bg-muted" />}
      {pr && (
        <Card>
          <CardHeader><CardTitle>#{pr.number} {pr.title}</CardTitle></CardHeader>
          <CardContent><FindingList findings={pr.findings} /></CardContent>
        </Card>
      )}
    </div>
  );
}
