"use client";
import Link from "next/link";
import { useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate, inr, STATUSES } from "@/lib/data";
import { billOf, useApp } from "@/lib/store";

export default function AdminBookings() {
  const { allBookings, users, technicians } = useApp();
  const [status, setStatus] = useState("All");
  const [q, setQ] = useState("");
  const list = allBookings.filter((b) => (status === "All" || b.status === status) &&
    (!q || `${b.id} ${users[b.phone] ?? ""} ${b.phone} ${b.address.pincode}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <h1 className="text-3xl font-bold">All bookings</h1>
      <div className="mt-5 flex flex-wrap gap-3">
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          {["All", ...STATUSES, "Cancelled"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input className="input max-w-xs" placeholder="Search ID, customer, mobile or pincode" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="panel mt-5 overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-slate"><tr><th className="p-3">ID</th><th>Customer</th><th>Service</th><th>When</th><th>Technician</th><th>Status</th><th>Amount</th></tr></thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id} className="border-b border-line last:border-0">
                <td className="p-3"><Link className="underline" href={`/admin/bookings/${b.id}`}>{b.id}</Link></td>
                <td>{users[b.phone] ?? b.phone}</td><td>{b.serviceName}</td><td>{fmtDate(b.date)}, {b.slot}</td>
                <td>{technicians.find((t) => t.id === b.technicianId)?.name ?? "Not assigned"}{b.techPending ? " (waiting)" : ""}</td>
                <td><StatusBadge status={b.status} /></td><td>{inr(billOf(b).total)}</td>
              </tr>
            ))}
            {list.length === 0 && <tr><td className="p-4 text-center text-slate" colSpan={7}>No bookings match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
