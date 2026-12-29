"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { clearToken } from "@/lib/session";
import ThemeToggle from "./theme-toggle";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/repos", label: "Repositories" },
  { href: "/reviews", label: "PR review" },
  { href: "/explain", label: "Explain code" },
  { href: "/architecture", label: "Architecture" },
  { href: "/tests", label: "Generate tests" },
  { href: "/docs", label: "Generate docs" },
  { href: "/debug", label: "Debug an error" },
  { href: "/ask", label: "Ask a repo" },
  { href: "/settings", label: "Settings" },
];

function SidebarContent() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();

  const logout = () => {
    clearToken();
    router.push("/login");
  };

  return (
    <>
      <header className="flex items-center justify-between border-b-2 border-foreground bg-card px-4 py-3 lg:hidden">
        <span className="flex items-center gap-2 font-heading text-lg font-bold"><Image src="/logo.png" alt="" width={28} height={28} />RepoLens</span>
        <button aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </header>
      <nav className={`${open ? "block" : "hidden"} border-b bg-card p-4 lg:fixed lg:inset-y-0 lg:block lg:w-56 lg:border-b-0 lg:border-r-2 lg:border-foreground`}>
        <p className="mb-6 hidden items-center gap-2 px-3 font-heading text-xl font-bold lg:flex"><Image src="/logo.png" alt="" width={32} height={32} />RepoLens</p>
        <ul className="space-y-1">
          {links.map((l) => (
            <li key={l.label}>
              <Link href={l.href} onClick={() => setOpen(false)}
                className={`block rounded-md px-3 py-2 text-sm hover:bg-muted ${path === l.href ? "bg-accent font-medium text-accent-foreground hover:bg-accent" : ""}`}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <button onClick={logout} className="mt-1 block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted">
          Log out
        </button>
        <ThemeToggle />
      </nav>
    </>
  );
}

export default function Sidebar() {
  return (
    <Suspense
      fallback={
        <div className="w-64 animate-pulse rounded-lg bg-muted" />
      }
    >
      <SidebarContent />
    </Suspense>
  )
}
