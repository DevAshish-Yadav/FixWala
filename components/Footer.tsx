"use client";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/data";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/technician")) return null;
  return (
    <footer className="border-t border-line bg-mist print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-8 text-sm text-slate">
        <span>© {BRAND}</span>
        <span>Visiting charge is fixed. Extra work is done only after you approve it.</span>
      </div>
    </footer>
  );
}
