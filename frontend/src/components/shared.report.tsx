"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FindingList from "@/components/finding-list";
import { useSharedReport } from "@/hooks/use-repos";

export default function SharedReport({ token }: { token: string }) {
  const { data, isLoading, error } = useSharedReport(token);

  if (isLoading) return <div className="h-40 animate-pulse rounded-lg bg-muted" />;
  if (error) return <p role="alert" className="text-destructive">This link is invalid or sharing was turned off.</p>;
  if (!data?.report) return <p className="text-muted-foreground">This report has no results yet.</p>;

  const { repo, report } = data;
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{repo.owner}/{repo.name}</h1>
        <p className="text-sm text-muted-foreground">
          Read-only report · {report.file_count} files · analyzed {new Date(report.analyzed_at).toLocaleDateString()}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {report.scores.map((s) => (
          <Card key={s.name}>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{s.name}</p>
              <p className="font-heading text-4xl font-bold">{s.score}%</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Findings</CardTitle></CardHeader>
        <CardContent>
          {report.findings.length ? <FindingList findings={report.findings} /> : <p className="text-sm text-muted-foreground">No findings.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
