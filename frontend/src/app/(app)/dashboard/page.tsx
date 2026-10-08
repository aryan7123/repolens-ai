"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboard } from "@/hooks/use-dashboard";

const dot = { high: "bg-red-600", medium: "bg-orange-500", low: "bg-yellow-500", good: "bg-green-600" };
const barColor = (n: number) => (n >= 80 ? "bg-teal-700" : n >= 65 ? "bg-yellow-500" : "bg-orange-500");

export default function DashboardPage() {
  const [repo, setRepo] = useState("");
  const { data, isLoading } = useDashboard();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Repository health</h1>
        <form onSubmit={(e) => e.preventDefault()} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="github.com/owner/repository" aria-label="Repository URL" />
          <Button type="submit" className="sm:w-40">Analyze repo</Button>
        </form>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-stone-200" />)
          : data?.health.map((h) => (
              <Card key={h.name}>
                <CardContent className="pt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-stone-600">{h.name}</span>
                    <span className="text-2xl font-semibold">{h.score}%</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-stone-200">
                    <div className={`h-2 rounded-full ${barColor(h.score)}`} style={{ width: `${h.score}%` }} />
                  </div>
                </CardContent>
              </Card>
            ))}
      </section>

      <Card id="review">
        <CardHeader><CardTitle>Latest review findings</CardTitle></CardHeader>
        <CardContent>
          <ul className="divide-y">
            {data?.findings.map((f) => (
              <li key={f.title} className="flex gap-3 py-3">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dot[f.level]}`} aria-hidden />
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="text-sm text-stone-600">Evidence: {f.evidence}</p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card id="debug">
        <CardHeader><CardTitle>Debug an error</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <textarea rows={4} placeholder="Paste an error or stack trace" aria-label="Error or stack trace"
            className="w-full rounded-md border bg-white p-3 text-sm focus-visible:outline-2 focus-visible:outline-teal-700" />
          <Button>Find likely causes</Button>
        </CardContent>
      </Card>
    </div>
  );
}
