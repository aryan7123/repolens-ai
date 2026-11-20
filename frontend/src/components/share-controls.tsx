"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadText, reportToMarkdown } from "@/lib/export";
import { useShare } from "@/hooks/use-repos";
import type { Repo, Report } from "@/lib/types";

export default function ShareControls({ repo, report }: { repo: Repo; report: Report }) {
  const [copied, setCopied] = useState(false);
  const { share, unshare } = useShare(repo.id);
  
  const url = repo.share_token ? `${window.location.origin}/shared/${repo.share_token}` : "";

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-3 print:hidden">
      <div className="flex flex-wrap gap-2 my-3">
        <Button variant="outline" onClick={() => downloadText(`${repo.name}-report.md`, reportToMarkdown(repo, report))}>
          Download Markdown
        </Button>
        <Button variant="outline" onClick={() => window.print()}>Save as PDF</Button>
        {!repo.share_token && (
          <Button onClick={() => share.mutate()} disabled={share.isPending}>Create share link</Button>
        )}
      </div>

      {repo.share_token && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input readOnly value={url} aria-label="Share link" onFocus={(e) => e.target.select()} />
          <Button onClick={copy}>{copied ? "Copied" : "Copy"}</Button>
          <Button variant="outline" onClick={() => unshare.mutate()} disabled={unshare.isPending}>Stop sharing</Button>
        </div>
      )}
      {(share.error || unshare.error) && (
        <p role="alert" className="text-sm text-destructive pb-1">{(share.error ?? unshare.error)?.message}</p>
      )}
    </div>
  );
}
