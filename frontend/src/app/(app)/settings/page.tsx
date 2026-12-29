"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChangePassword, useDeleteAccount, useMe, useUpdateName } from "@/hooks/use-settings";
import { clearToken } from "@/lib/session";
import type { Me } from "@/lib/types";

function ProfileCard({ me }: { me: Me }) {
    const [name, setName] = useState(me.name);
    const update = useUpdateName();
    const initials = me.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

    return (
        <Card>
            <CardContent className="space-y-6 pt-6">
                <div className="flex items-center gap-4">
                    <div className="flex size-16 shrink-0 items-center justify-center border-2 border-foreground bg-accent font-heading text-2xl font-bold text-accent-foreground">
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-heading text-xl font-semibold">{me.name}</p>
                        <p className="truncate text-sm text-muted-foreground">{me.email}</p>
                        <p className="mt-1 text-xs font-medium">{me.is_email_verified ? "Email verified" : "Email not verified"}</p>
                    </div>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); update.mutate(name.trim()); }} className="space-y-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" value={name} maxLength={255} required onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" value={me.email} disabled />
                        <p className="text-xs text-muted-foreground">Your email can&apos;t be changed.</p>
                    </div>
                    {update.error && <p role="alert" className="text-sm text-destructive">{update.error.message}</p>}
                    {update.isSuccess && name.trim() === me.name && <p role="status" className="text-sm">Name updated.</p>}
                    <Button type="submit" disabled={update.isPending || !name.trim() || name.trim() === me.name}>
                        {update.isPending ? "Saving…" : "Save changes"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function AppearanceCard() {
    const { theme, setTheme } = useTheme();
    return (
        <Card>
            <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
                {(["light", "dark", "system"] as const).map((t) => (
                    <Button key={t} variant={theme === t ? "default" : "outline"} aria-pressed={theme === t} onClick={() => setTheme(t)}>
                        {t === "system" ? "Match my device" : t === "light" ? "Light" : "Dark"}
                    </Button>
                ))}
            </CardContent>
        </Card>
    );
}

function PasswordCard({ me }: { me: Me }) {
    const [form, setForm] = useState({ current: "", next: "", confirm: "" });
    const [localError, setLocalError] = useState("");
    const change = useChangePassword();

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setLocalError("");
        if (form.next.length < 8) return setLocalError("New password must be at least 8 characters");
        if (form.next !== form.confirm) return setLocalError("The new passwords don't match");
        change.mutate(
            { current_password: form.current, new_password: form.next },
            { onSuccess: () => setForm({ current: "", next: "", confirm: "" }) },
        );
    };

    const field = (id: keyof typeof form, label: string, autoComplete: string) => (
        <div className="space-y-1.5">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} type="password" required autoComplete={autoComplete} value={form[id]}
                onChange={(e) => setForm({ ...form, [id]: e.target.value })} />
        </div>
    );

    return (
        <Card>
            <CardHeader><CardTitle>Password</CardTitle></CardHeader>
            <CardContent>
                {!me.has_password ? (
                    <p className="text-sm text-muted-foreground">You signed in with Google or GitHub, so this account has no password.</p>
                ) : (
                    <form onSubmit={submit} className="space-y-3">
                        {field("current", "Current password", "current-password")}
                        {field("next", "New password", "new-password")}
                        {field("confirm", "Confirm new password", "new-password")}
                        {(localError || change.error) && (
                            <p role="alert" className="text-sm text-destructive">{localError || change.error?.message}</p>
                        )}
                        {change.isSuccess && <p role="status" className="text-sm">Password changed.</p>}
                        <Button type="submit" disabled={change.isPending}>{change.isPending ? "Saving…" : "Change password"}</Button>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}

function DeleteCard({ me }: { me: Me }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [typed, setTyped] = useState("");
    const remove = useDeleteAccount();

    const confirm = () =>
        remove.mutate(undefined, {
            onSuccess: () => {
                clearToken();
                router.replace("/signup");
            },
        });

    return (
        <Card className="border-destructive shadow-[4px_4px_0_0_var(--destructive)]">
            <CardHeader><CardTitle>Delete account</CardTitle></CardHeader>
            <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                    This permanently deletes your account, repositories, reports and shared links. It can&apos;t be undone.
                </p>
                {!open ? (
                    <Button variant="destructive" onClick={() => setOpen(true)}>Delete my account</Button>
                ) : (
                    <div className="space-y-3">
                        <Label htmlFor="confirm-email">Type {me.email} to confirm</Label>
                        <Input id="confirm-email" value={typed} onChange={(e) => setTyped(e.target.value)} />
                        {remove.error && <p role="alert" className="text-sm text-destructive">{remove.error.message}</p>}
                        <div className="flex gap-2">
                            <Button variant="destructive" onClick={confirm} disabled={typed !== me.email || remove.isPending}>
                                {remove.isPending ? "Deleting…" : "Delete forever"}
                            </Button>
                            <Button variant="outline" onClick={() => { setOpen(false); setTyped(""); }}>Cancel</Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function SettingsPage() {
    const { data: me, isLoading, error } = useMe();

    if (isLoading) return <div className="h-64 animate-pulse rounded-lg bg-muted" />;
    if (error || !me) return <p role="alert" className="text-sm text-destructive">{error?.message ?? "Could not load your account"}</p>;

    return (
        <div className="mx-auto max-w-2xl space-y-8">
            <h1 className="text-2xl font-semibold">Settings</h1>
            <ProfileCard me={me} />
            <AppearanceCard />
            <PasswordCard me={me} />
            <DeleteCard me={me} />
        </div>
    );
}
