"use client";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate, inr, nextDays } from "@/lib/data";
import { useApp } from "@/lib/store";

export default function AdminDashboard() {
  const { allBookings, allComplaints, users } = useApp();
  const today = nextDays(1)[0];
  const needTech = allBookings.filter((b) => ["Requested", "Confirmed"].includes(b.status) && (!b.technicianId || false));
  const active = allBookings.filter((b) => ["Technician Assigned", "On the Way", "Reached", "In Progress"].includes(b.status));
  const revenue = allBookings.reduce((t, b) => t + (b.payment?.amount ?? 0), 0);
  const cards: [string, string | number][] = [
    ["Bookings today", allBookings.filter((b) => b.date === today && b.status !== "Cancelled").length],
    ["Need a technician", needTech.length], ["Jobs in progress", active.length],
    ["Revenue collected", inr(revenue)], ["Open complaints", allComplaints.filter((c) => c.status === "Open").length],
  ];
  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map(([k, v]) => <div key={k} className="panel"><p className="font-display text-2xl font-bold">{v}</p><p className="text-sm text-slate">{k}</p></div>)}
      </div>

      <h2 className="mt-8 text-xl font-bold">Waiting for a technician</h2>
      <div className="mt-3 space-y-3">
        {needTech.length === 0 && <div className="panel text-center text-sm">All bookings have a technician.</div>}
        {needTech.map((b) => (
          <Link key={b.id} href={`/admin/bookings/${b.id}`} className="panel flex items-center justify-between gap-3 hover:border-ink">
            <div><p className="font-bold">{b.serviceName} · {b.id}</p><p className="text-sm text-slate">{users[b.phone] ?? b.phone} · {fmtDate(b.date)}, {b.slot}</p></div>
            <span className="btn btn-primary px-4 py-2 text-sm">Assign</span>
          </Link>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">Recent bookings</h2>
      <div className="panel mt-3 overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-slate"><tr><th className="p-3">ID</th><th>Customer</th><th>Service</th><th>When</th><th>Status</th></tr></thead>
          <tbody>
            {allBookings.slice(0, 6).map((b) => (
              <tr key={b.id} className="border-b border-line last:border-0">
                <td className="p-3"><Link className="underline" href={`/admin/bookings/${b.id}`}>{b.id}</Link></td>
                <td>{users[b.phone] ?? b.phone}</td><td>{b.serviceName}</td><td>{fmtDate(b.date)}</td><td><StatusBadge status={b.status} /></td>
              </tr>
            ))}
            {allBookings.length === 0 && <tr><td className="p-4 text-center text-slate" colSpan={5}>No bookings yet. Make one from the customer site.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
