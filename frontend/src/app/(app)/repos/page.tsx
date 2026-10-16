"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useRepos, useAddRepo } from "@/hooks/use-repos";

export default function ReposPage() {
    const [url, setUrl] = useState("");
    const { data: repos, isLoading, error } = useRepos();
    const addRepo = useAddRepo();

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        addRepo.mutate(url.trim(), { onSuccess: () => setUrl("") });
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-semibold">Repositories</h1>
                <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://github.com/owner/repository" aria-label="GitHub repository URL" />
                    <Button type="submit" className="sm:w-40" disabled={addRepo.isPending || !url.trim()}>
                        {addRepo.isPending ? "Connecting…" : "Connect repo"}
                    </Button>
                </form>
                {addRepo.error && <p role="alert" className="mt-2 text-sm text-destructive">{addRepo.error.message}</p>}
            </div>

            {isLoading && <div className="h-24 animate-pulse rounded-lg bg-muted" />}
            {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
            {repos?.length === 0 && <p className="text-muted-foreground">No repositories yet. Paste a GitHub URL above to start.</p>}

            <ul className="space-y-3">
                {repos?.map((repo) => (
                    <li key={repo.id}>
                        <Card>
                            <CardContent className="flex items-center justify-between gap-4 pt-6">
                                <div className="min-w-0">
                                    <p className="truncate font-medium">{repo.owner}/{repo.name}</p>
                                    <p className="text-sm text-muted-foreground">Added {new Date(repo.created_at).toLocaleDateString()}</p>
                                </div>
                                <Link href={`/repos/${repo.id}`} className="shrink-0 text-sm font-medium text-teal-800 dark:text-teal-300 underline underline-offset-4">
                                    View report
                                </Link>
                            </CardContent>
                        </Card>
                    </li>
                ))}
            </ul>
        </div>
    );
}
