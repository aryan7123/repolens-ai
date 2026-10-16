"use client";

import Link from "next/link";
import ReportView from "@/components/report-view";
import { useRepos } from "@/hooks/use-repos";

export default function DashboardPage() {
  const { data: repos, isLoading } = useRepos();

  if (isLoading) return <div className="h-40 animate-pulse rounded-lg bg-muted" />;

  if (!repos?.length) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">No repository connected yet.</p>
        <Link href="/repos" className="mt-2 inline-block font-medium text-teal-800 dark:text-teal-300 underline underline-offset-4">
          Connect your first repository
        </Link>
      </div>
    );
  }

  return <ReportView repoId={repos[0].id} />;
}
