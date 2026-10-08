"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const isSignup = mode === "signup";

  const submit = useMutation({
    // TODO when FastAPI is ready: mutationFn: () => api(`/auth/${mode}`, form)  (import { api } from "@/lib/api")
    mutationFn: async () => {
      if (form.password.length < 8) throw new Error("Password must be at least 8 characters");
      return form;
    },
    onSuccess: () => router.push("/dashboard"),
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-semibold">{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-1 text-sm text-stone-600">
        {isSignup ? "Connect a repository and get a report in minutes." : "Log in to see your repository reports."}
      </p>

      <form onSubmit={(e) => { e.preventDefault(); submit.mutate(); }} className="mt-8 space-y-4">
        {isSignup && (
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" required value={form.name} onChange={set("name")} autoComplete="name" />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required value={form.password} onChange={set("password")}
            autoComplete={isSignup ? "new-password" : "current-password"} />
        </div>
        {submit.error && <p role="alert" className="text-sm text-red-700">{submit.error.message}</p>}
        <Button type="submit" className="w-full" disabled={submit.isPending}>
          {submit.isPending ? "Please wait…" : isSignup ? "Create account" : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-stone-600">
        {isSignup ? "Already have an account?" : "New here?"}{" "}
        <Link className="font-medium text-teal-800 underline underline-offset-4" href={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
