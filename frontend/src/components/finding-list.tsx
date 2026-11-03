import type { Finding } from "@/lib/mock";

const color = { high: "bg-red-600", medium: "bg-orange-500", low: "bg-yellow-500", good: "bg-green-600" };
const label = { high: "High risk", medium: "Medium risk", low: "Low risk", good: "Good" };

export default function FindingList({ findings }: { findings: Finding[] }) {
  return (
    <ul className="divide-y">
      {findings.map((f) => (
        <li key={f.title} className="flex gap-3 py-3">
          <span className={`mt-1.5 size-3 shrink-0 rounded-[2px] border-2 border-foreground ${color[f.level]}`} aria-label={label[f.level]} />
          <div>
            <p className="font-medium">{f.title}</p>
            <p className="text-sm text-muted-foreground">Evidence: {f.evidence}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
