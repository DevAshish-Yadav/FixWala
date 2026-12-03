"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BRAND } from "@/lib/data";
import { useApp } from "@/lib/store";

const nav: [string, string][] = [["/technician", "Dashboard"], ["/technician/jobs", "Jobs"], ["/technician/earnings", "Earnings"], ["/technician/profile", "Profile"]];

export default function TechnicianLayout({ children }: { children: ReactNode }) {
  const { ready, tech } = useApp();
  const path = usePathname();
  const router = useRouter();
  const isLogin = path === "/technician/login";
  useEffect(() => { if (ready && !tech && !isLogin) router.replace("/technician/login"); }, [ready, tech, isLogin, router]);
  if (isLogin) return <>{children}</>;
  if (!ready || !tech) return <p className="p-8 text-slate">Loading…</p>;
  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-line bg-ink text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <span className="font-display font-bold">{BRAND} Partner</span>
          <span className="text-sm text-white/70">{tech.name}</span>
        </div>
        <nav className="mx-auto flex max-w-3xl gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium">
          {nav.map(([h, l]) => (
            <Link key={h} href={h} className={`whitespace-nowrap border-b-2 pb-1 ${path === h || (h !== "/technician" && path.startsWith(h)) ? "border-volt" : "border-transparent text-white/70"}`}>{l}</Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-8">{children}</div>
    </div>
  );
}
