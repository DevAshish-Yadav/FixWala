"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { coupons } from "@/lib/data";

export default function OffersPage() {
  const router = useRouter();
  const [copied, setCopied] = useState("");
  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code); setCopied(code); setTimeout(() => setCopied(""), 2000); } catch {}
  };
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Offers</h1>
      <p className="mt-1 text-slate">Enter a code at the review step when you book.</p>
      <div className="mt-6 space-y-3">
        {coupons.map((c) => (
          <div key={c.code} className="panel flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-bold">{c.title}</h2><p className="text-sm text-slate">{c.desc}</p></div>
            <button className="chip font-mono font-semibold" onClick={() => copy(c.code)}>{copied === c.code ? "Copied" : c.code}</button>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={goBack} className="btn btn-ghost cursor-pointer">Back</button>
        <Link href="/services" className="btn btn-primary">Book a service</Link>
      </div>
    </div>
  );
}
