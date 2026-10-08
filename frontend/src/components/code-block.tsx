"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function CodeBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-md border bg-white p-4 pr-20 text-sm">{text}</pre>
      <Button size="sm" variant="outline" onClick={copy} className="absolute right-2 top-2">
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
