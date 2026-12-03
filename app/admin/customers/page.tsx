"use client";
import Link from "next/link";
import { inr } from "@/lib/data";
import { useApp } from "@/lib/store";

export default function AdminCustomers() {
  const { users, allBookings } = useApp();
  const phones = Array.from(new Set([...Object.keys(users), ...allBookings.map((b) => b.phone)]));
  return (
    <div>
      <h1 className="text-3xl font-bold">Customers</h1>
      <div className="mt-6 space-y-3">
        {phones.length === 0 && <div className="panel text-center text-sm">No customers yet.</div>}
        {phones.map((p) => {
          const bs = allBookings.filter((b) => b.phone === p);
          const spent = bs.reduce((t, b) => t + (b.payment?.amount ?? 0), 0);
          return (
            <details key={p} className="panel">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
                <span className="font-bold">{users[p] ?? "Customer"} <span className="font-normal text-slate">· +91 {p}</span></span>
                <span className="text-sm text-slate">{bs.length} booking(s) · {inr(spent)} paid</span>
              </summary>
              <ul className="mt-3 space-y-1 text-sm">
                {bs.map((b) => <li key={b.id}><Link className="underline" href={`/admin/bookings/${b.id}`}>{b.id}</Link> · {b.serviceName} · {b.status}</li>)}
                {bs.length === 0 && <li className="text-slate">No bookings.</li>}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
