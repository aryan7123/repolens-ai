"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

import { api } from "@/lib/api";
import { savePendingEmail, saveToken } from "@/lib/session";
import { EyeIcon, EyeOffIcon } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const isSignup = mode === "signup";

  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  }

  const submit = useMutation({
    mutationFn: async () => {
      if (isSignup && !form.name.trim()) {
        throw new Error("Name is required");
      }

      if (!form.email.trim()) {
        throw new Error("Email is required");
      }

      if (!form.password) {
        throw new Error("Password is required");
      }

      return api<{
        message: string;
        access_token?: string;
      }>(
        isSignup ? "/auth/register" : "/auth/login",
        isSignup
          ? form
          : {
            email: form.email,
            password: form.password,
          }
      );
    },

    onSuccess: (data) => {
      savePendingEmail(form.email);

      // Signup: redirect to email verification
      if (isSignup) {
        router.push("/email-verification");
        return;
      }

      // Login: save JWT token
      if (!data.access_token) {
        submit.reset();
        return;
      }

      saveToken(data.access_token);

      // Redirect to dashboard
      router.replace("/dashboard");
      router.refresh();
    },
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (submit.error) {
      const timer = setTimeout(() => {
        submit.reset();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [submit, submit.error]);

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-semibold">{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isSignup ? "Connect a repository and get a report in minutes." : "Log in to see your repository reports."}
      </p>

      <form onSubmit={(e) => { e.preventDefault(); submit.mutate(); }} className="mt-8 space-y-4">
        {isSignup && (
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={form.name} onChange={set("name")} autoComplete="name" />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        </div>
        <div className="relative space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type={showPassword ? "text" : "password"} value={form.password} onChange={set("password")}
            autoComplete={isSignup ? "new-password" : "current-password"} />
          <button
            type="button"
            onClick={togglePassword}
            className="absolute top-[25px] right-0 flex items-center pr-3 text-sm text-muted-foreground hover:text-stone-900"
          >
            {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        </div>
        {submit.error && <p role="alert" className="text-sm text-destructive">{submit.error.message}</p>}
        <Button type="submit" className="w-full" disabled={submit.isPending}>
          {submit.isPending ? "Please wait…" : isSignup ? "Create account" : "Log in"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-muted-foreground">
        {!isSignup && <Link className="font-medium text-teal-800 dark:text-teal-300 underline underline-offset-4" href="/forgot-password">Forgot Password?</Link>}
      </p>

      <p className="mt-3 text-sm text-muted-foreground">
        {isSignup ? "Already have an account?" : "New here?"}{" "}
        <Link className="font-medium text-teal-800 dark:text-teal-300 underline underline-offset-4" href={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <Link href={`${API}/auth/google/login`} className={buttonVariants({ variant: "outline" })}>
          Google
        </Link>
        <Link href={`${API}/auth/github/login`} className={buttonVariants({ variant: "outline" })}>
          GitHub
        </Link>
      </div>
    </div>
  );
}
