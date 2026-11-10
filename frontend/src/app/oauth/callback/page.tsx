"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveToken } from "@/lib/session";

export default function OAuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");

    if (token) {
      saveToken(token);
      router.replace("/dashboard");
    } else {
      router.replace("/login?error=oauth");
    }
  }, [router]);

  return <p className="p-8 text-sm text-muted-foreground">Signing you in…</p>;
}
