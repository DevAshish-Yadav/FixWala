"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BRAND } from "@/lib/data";
import { useApp } from "@/lib/store";

const nav: [string, string][] = [
  ["/admin", "Dashboard"], ["/admin/bookings", "Bookings"], ["/admin/technicians", "Technicians"], ["/admin/customers", "Customers"],
  ["/admin/payments", "Payments"], ["/admin/complaints", "Complaints"], ["/admin/reports", "Reports"], ["/admin/services", "Services"],
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { ready, adminIn, adminLogout, allComplaints } = useApp();
  const path = usePathname();
  const router = useRouter();
  const isLogin = path === "/admin/login";
  useEffect(() => { if (ready && !adminIn && !isLogin) router.replace("/admin/login"); }, [ready, adminIn, isLogin, router]);
  if (isLogin) return <>{children}</>;
  if (!ready || !adminIn) return <p className="p-8 text-slate">Loading…</p>;
  const open = allComplaints.filter((c) => c.status === "Open").length;
  return (
    <div className="min-h-screen bg-mist">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="font-display font-bold">{BRAND} Admin</span>
          <button className="text-sm underline" onClick={() => { adminLogout(); router.push("/admin/login"); }}>Log out</button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium">
          {nav.map(([h, l]) => (
            <Link key={h} href={h} className={`whitespace-nowrap border-b-2 pb-1 ${path === h || (h !== "/admin" && path.startsWith(h)) ? "border-volt" : "border-transparent text-white/70"}`}>
              {l}{h === "/admin/complaints" && open > 0 ? ` (${open})` : ""}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </div>
  );
}
