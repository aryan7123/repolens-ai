"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDebug } from "@/hooks/use-generate";

export default function DebugPage() {
  const [error, setError] = useState("TypeError: Cannot read properties of undefined (reading 'name')");
  const debug = useDebug();
  const result = debug.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Debug an error</h1>

      <textarea value={error} onChange={(e) => setError(e.target.value)} rows={5} aria-label="Error message or stack trace"
        className="w-full rounded-md border bg-card p-3 font-mono text-sm focus-visible:outline-2 focus-visible:outline-teal-700" />
      <Button onClick={() => debug.mutate(error)} disabled={debug.isPending || !error.trim()}>
        {debug.isPending ? "Searching the repository…" : "Find likely causes"}
      </Button>

      {result && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Likely causes</CardTitle></CardHeader>
            <CardContent>
              <ul className="divide-y">
                {result.causes.map((c) => (
                  <li key={c.title} className="py-3">
                    <p className="font-medium">{c.title} <span className="text-sm font-normal text-muted-foreground">({c.confidence} confidence)</span></p>
                    <p className="text-sm text-muted-foreground">Evidence: {c.evidence}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Relevant files</CardTitle></CardHeader>
              <CardContent><ul className="space-y-1 font-mono text-sm">{result.files.map((f) => <li key={f}>{f}</li>)}</ul></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Recent commits</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">{result.commits.map((c) => <li key={c.hash}><span className="font-mono">{c.hash}</span> {c.message}</li>)}</ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
