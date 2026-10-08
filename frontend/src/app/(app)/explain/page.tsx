"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useExplain } from "@/hooks/use-analysis";

const sections = [
  { key: "dependencies", title: "Dependencies" },
  { key: "problems", title: "Potential problems" },
  { key: "performance", title: "Performance" },
  { key: "tests", title: "Suggested tests" },
] as const;

export default function ExplainPage() {
  const [code, setCode] = useState("const result = await fetch(`${BASE_URL}/users/${id}`).then((r) => r.json());");
  const explain = useExplain();
  const result = explain.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Explain code</h1>

      <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={6} aria-label="Code to explain"
        className="w-full rounded-md border bg-white p-3 font-mono text-sm focus-visible:outline-2 focus-visible:outline-teal-700" />
      <Button onClick={() => explain.mutate(code)} disabled={explain.isPending || !code.trim()}>
        {explain.isPending ? "Explaining…" : "Explain this code"}
      </Button>

      {result && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>What it does</CardTitle></CardHeader>
            <CardContent>{result.summary}</CardContent>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((s) => (
              <Card key={s.key}>
                <CardHeader><CardTitle className="text-base">{s.title}</CardTitle></CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {result[s.key].map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
