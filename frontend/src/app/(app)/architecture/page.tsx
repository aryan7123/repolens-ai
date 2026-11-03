"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useArchitecture } from "@/hooks/use-analysis";
import { useSelectedRepo } from "@/hooks/use-selected-repos";

export default function ArchitecturePage() {
  const { repoId } = useSelectedRepo();
  const { data, isLoading } = useArchitecture(repoId);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Architecture</h1>

      {isLoading && <div className="h-32 animate-pulse rounded-lg bg-muted" />}

      <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
        {data?.layers.map((layer, i) => (
          <div key={layer.name} className="flex flex-col items-center gap-2 md:flex-1 md:flex-row">
            <div className="w-full rounded-lg border bg-card p-4 text-center">
              <p className="font-medium">{layer.name}</p>
              <p className="text-sm text-muted-foreground">{layer.detail}</p>
            </div>
            {i < data.layers.length - 1 && <span aria-hidden className="text-stone-400 max-md:rotate-90">→</span>}
          </div>
        ))}
      </div>

      {data && (
        <Card>
          <CardHeader><CardTitle>Bottlenecks</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y">
              {data.bottlenecks.length > 0 ? (
                data.bottlenecks.map((b) => (
                  <li key={b.title} className="py-3">
                    <p className="font-medium">{b.title}</p>
                    <p className="text-sm text-muted-foreground">Evidence: {b.evidence}</p>
                  </li>
                ))
              ) : (
                <h4>No Bottlenecks Found</h4>
              )}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
