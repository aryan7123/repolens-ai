
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ReportView from "@/components/report-view";

type RepoReportPageProps = {
    params: Promise<{ id: string }>;
};

export default async function RepoReportPage({
    params,
}: RepoReportPageProps) {
    const { id } = await params;

    const repoId = Number(id);

    if (!Number.isSafeInteger(repoId) || repoId <= 0) {
        notFound();
    }

    return (
        <Suspense
            fallback={
                <div className="h-40 animate-pulse rounded-lg bg-stone-200" />
            }
        >
            <ReportView repoId={Number(id)} />
        </Suspense>
    );
}
