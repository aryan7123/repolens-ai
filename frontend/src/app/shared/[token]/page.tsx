import { Suspense } from "react";
import SharedReport from "@/components/shared.report";

type Params = Promise<{ token: string }>;

async function Report({ params }: { params: Params }) {
  const { token } = await params;
  
  return <SharedReport token={token} />;
}

export default function SharedPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-8">
      <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" />}>
        <Report params={params} />
      </Suspense>
    </main>
  );
}
