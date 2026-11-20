"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FindingList from "@/components/finding-list";
import { useAnalyze, useReport } from "@/hooks/use-repos";
import ScoreTrend from "./score-trend";
import ShareControls from "./share-controls";

const barColor = (n: number) => (n >= 80 ? "bg-primary" : n >= 65 ? "bg-accent" : "bg-destructive");

export default function ReportView({ repoId }: { repoId: number }) {
    const { data, isLoading, error } = useReport(repoId);
    const analyze = useAnalyze(repoId);

    if (isLoading) return <div className="h-40 animate-pulse rounded-lg bg-muted" />;
    if (error || !data) return <p role="alert" className="text-sm text-destructive">{error?.message ?? "Could not load report"}</p>;

    const { repo, report } = data;

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">{repo.owner}/{repo.name}</h1>

                    {report && <ShareControls repo={repo} report={report}/>}

                    {report && (
                        <p className="text-sm text-muted-foreground">
                            {report.file_count} files · {report.route_count} routes · analyzed {new Date(report.analyzed_at).toLocaleString()}
                        </p>
                    )}
                </div>
                <Button className="print:hidden" onClick={() => analyze.mutate()} disabled={analyze.isPending}>
                    {analyze.isPending ? "Analyzing…" : report ? "Re-run analysis" : "Run analysis"}
                </Button>
            </div>

            {analyze.error && <p role="alert" className="text-sm text-destructive">{analyze.error.message}</p>}

            {!report ? (
                <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                    This repository hasn&apos;t been analyzed yet. Click &quot;Run analysis&quot; to start.
                </p>
            ) : (
                <>
                    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {report.scores.map((s) => (
                            <Card key={s.name}>
                                <CardContent className="pt-6">
                                    <div className="flex items-baseline justify-between">
                                        <span className="text-sm text-muted-foreground">{s.name}</span>
                                        <span className="font-heading text-4xl font-bold">{s.score}%</span>
                                    </div>
                                    <div className="mt-3 h-3 border-2 border-foreground bg-muted">
                                        <div className={`fill h-full ${barColor(s.score)}`} style={{ width: `${s.score}%` }} />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </section>

                    <ScoreTrend repoId={repoId}/>

                    <Card>
                        <CardHeader><CardTitle>Findings</CardTitle></CardHeader>
                        <CardContent>
                            {report.findings.length === 0
                                ? <p className="text-sm text-muted-foreground">No findings.</p>
                                : <FindingList findings={report.findings} />}
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
