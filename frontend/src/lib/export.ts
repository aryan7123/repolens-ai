import type { Repo, Report } from "@/lib/types";

export function reportToMarkdown(repo: Repo, report: Report) {
  const scores = report.scores.map((s) => `| ${s.name} | ${s.score}% |`).join("\n");
  const findings =
    report.findings.map((f) => `- **[${f.level.toUpperCase()}]** ${f.title}: ${f.evidence}`).join("\n") || "No findings.";

  return `# ${repo.owner}/${repo.name}

Analyzed ${new Date(report.analyzed_at).toLocaleDateString()} · ${report.file_count} files · ${report.route_count} routes

## Scores

| Area | Score |
|---|---|
${scores}

## Findings

${findings}
`;
}

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();
  
  URL.revokeObjectURL(url);
}
