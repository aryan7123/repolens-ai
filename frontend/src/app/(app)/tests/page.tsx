"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import CodeBlock from "@/components/code-block";
import { useGenerateTests } from "@/hooks/use-generate";
import { testTypes, type TestType } from "@/lib/mock";

export default function TestsPage() {
  const [code, setCode] = useState("async function getUser(id) {\n  return fetch(`/users/${id}`).then((r) => r.json());\n}");
  const [tab, setTab] = useState<TestType>("Unit");
  const generate = useGenerateTests();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Generate tests</h1>

      <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={6} aria-label="Code to test"
        className="w-full rounded-md border bg-card p-3 font-mono text-sm focus-visible:outline-2 focus-visible:outline-teal-700" />
      <Button onClick={() => generate.mutate(code)} disabled={generate.isPending || !code.trim()}>
        {generate.isPending ? "Generating…" : "Generate tests"}
      </Button>

      {generate.data && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {testTypes.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`rounded-md border px-3 py-1.5 text-sm ${t === tab ? "border-teal-800 bg-teal-50 dark:bg-teal-950 font-medium" : "bg-card"}`}>
                {t}
              </button>
            ))}
          </div>
          <CodeBlock text={generate.data[tab]} />
        </div>
      )}
    </div>
  );
}
