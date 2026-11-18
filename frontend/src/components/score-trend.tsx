"use client";

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useHistory } from "@/hooks/use-repos";

const COLORS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-5)", "var(--chart-4)", "var(--chart-2)"];

export default function ScoreTrend({ repoId }: { repoId: number }) {
    const { data } = useHistory(repoId);
    
    if (!data) return null;

    const rows = data.map((p) => ({
        date: new Date(p.analyzed_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
        ...Object.fromEntries(p.scores.map((s) => [s.name, s.score])),
    }));
    const names = [...new Set(data.flatMap((p) => p.scores.map((s) => s.name)))];

    return (
        <Card>
            <CardHeader><CardTitle>Score trend</CardTitle></CardHeader>
            <CardContent>
                {data.length < 2 ? (
                    <p className="text-sm text-muted-foreground">Run the analysis again later to see how the scores change.</p>
                ) : (
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={rows}>
                                <CartesianGrid stroke="var(--border)" />
                                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                <YAxis domain={[0, 100]} width={32} tick={{ fontSize: 12 }} />
                                <Tooltip contentStyle={{ background: "var(--card)", border: "2px solid var(--foreground)" }} />
                                <Legend />
                                {names.map((name, i) => (
                                    <Line key={name} dataKey={name} type="monotone" stroke={COLORS[i % COLORS.length]} strokeWidth={2} connectNulls />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}