import { Suspense } from "react";
import { notFound } from "next/navigation";
import ReportView from "@/components/report-view";

type Params = Promise<{ id: string }>;

async function Report({ params }: { params: Params }) {
  const { id } = await params;
  const repoId = Number(id);

  if (!Number.isSafeInteger(repoId) || repoId <= 0) {
    notFound();
  }

  return <ReportView repoId={repoId} />;
}

export default function RepoReportPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-stone-200" />}>
      <Report params={params} />
    </Suspense>
  );
}
