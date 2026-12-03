"use client";
import Link from "next/link";
import { useState } from "react";
import { inr } from "@/lib/data";
import { earningOf, useApp } from "@/lib/store";

export default function AdminPayments() {
  const { allBookings, users, technicians, payouts, markPayout } = useApp();
  const [tab, setTab] = useState("Transactions");
  const paid = allBookings.filter((b) => b.payment).sort((a, b) => b.payment!.paidAt.localeCompare(a.payment!.paidAt));
  return (
    <div>
      <h1 className="text-3xl font-bold">Payments</h1>
      <div className="mt-5 flex gap-2">{["Transactions", "Technician payouts"].map((t) => <button key={t} className={`chip ${tab === t ? "chip-on" : ""}`} onClick={() => setTab(t)}>{t}</button>)}</div>

      {tab === "Transactions" ? (
        <div className="panel mt-5 overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-slate"><tr><th className="p-3">Date</th><th>Booking</th><th>Customer</th><th>Method</th><th>Reference</th><th className="pr-3 text-right">Amount</th></tr></thead>
            <tbody>
              {paid.map((b) => (
                <tr key={b.id} className="border-b border-line last:border-0">
                  <td className="p-3">{new Date(b.payment!.paidAt).toLocaleDateString("en-IN")}</td>
                  <td><Link className="underline" href={`/admin/bookings/${b.id}`}>{b.id}</Link></td><td>{users[b.phone] ?? b.phone}</td>
                  <td>{b.payment!.method}</td><td>{b.payment!.txnId ?? "Cash"}</td><td className="pr-3 text-right font-medium">{inr(b.payment!.amount)}</td>
                </tr>
              ))}
              {paid.length === 0 && <tr><td className="p-4 text-center text-slate" colSpan={6}>No payments yet.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {technicians.map((t) => {
            const earned = allBookings.filter((b) => b.technicianId === t.id).reduce((s, b) => s + earningOf(b), 0);
            const sent = payouts.filter((p) => p.techId === t.id).reduce((s, p) => s + p.amount, 0);
            const due = earned - sent;
            return (
              <div key={t.id} className="panel flex flex-wrap items-center justify-between gap-3 text-sm">
                <div><p className="font-bold">{t.name}</p><p className="text-slate">Earned {inr(earned)} · Paid out {inr(sent)}</p></div>
                <div className="flex items-center gap-3"><span className="font-bold">{inr(due)} due</span>
                  <button className="btn btn-dark px-4 py-2" disabled={due <= 0} onClick={() => markPayout(t.id, due)}>Mark paid</button></div>
              </div>
            );
          })}
          <p className="text-xs text-slate">Marking paid only records the payout. Send the money through your bank or a payouts API.</p>
        </div>
      )}
    </div>
  );
}
