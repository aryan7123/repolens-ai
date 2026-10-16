"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import CodeBlock from "@/components/code-block";
import { useGenerateDocs } from "@/hooks/use-generate";
import { docTypes, type DocType } from "@/lib/mock";

export default function DocsPage() {
  const [type, setType] = useState<DocType>("README");
  const generate = useGenerateDocs();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Generate documentation</h1>

      <div className="flex flex-wrap gap-2">
        {docTypes.map((t) => (
          <button key={t} onClick={() => setType(t)}
            className={`rounded-md border px-3 py-1.5 text-sm ${t === type ? "border-teal-800 bg-teal-50 dark:bg-teal-950 font-medium" : "bg-card"}`}>
            {t}
          </button>
        ))}
      </div>

      <Button onClick={() => generate.mutate(type)} disabled={generate.isPending}>
        {generate.isPending ? "Generating…" : `Generate ${type}`}
      </Button>

      {generate.data && <CodeBlock text={generate.data} />}
    </div>
  );
}
