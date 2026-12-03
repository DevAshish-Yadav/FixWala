"use client";
import { fmtDate, inr } from "@/lib/data";
import { earningOf, TECH_SHARE, useApp } from "@/lib/store";

export default function Earnings() {
  const { tech, allBookings, payouts } = useApp();
  if (!tech) return null;
  const paidJobs = allBookings.filter((b) => b.technicianId === tech.id && b.payment);
  const earned = paidJobs.reduce((t, b) => t + earningOf(b), 0);
  const paidOut = payouts.filter((p) => p.techId === tech.id);
  const received = paidOut.reduce((t, p) => t + p.amount, 0);
  return (
    <div>
      <h1 className="text-3xl font-bold">Earnings</h1>
      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        {[["Earned", inr(earned)], ["Received", inr(received)], ["To be paid", inr(earned - received)]].map(([k, v]) => (
          <div key={k} className="panel"><p className="font-display text-xl font-bold">{v}</p><p className="text-xs text-slate">{k}</p></div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate">You earn {Math.round(TECH_SHARE * 100)}% of each paid booking.</p>
      <h2 className="mt-8 text-xl font-bold">Completed and paid jobs</h2>
      <div className="mt-3 space-y-3">
        {paidJobs.length === 0 && <div className="panel text-center text-sm">No paid jobs yet.</div>}
        {paidJobs.map((b) => (
          <div key={b.id} className="panel flex justify-between text-sm"><div><p className="font-bold">{b.serviceName}</p><p className="text-slate">{fmtDate(b.date)} · {b.id}</p></div><p className="font-bold">{inr(earningOf(b))}</p></div>
        ))}
      </div>
      {paidOut.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-bold">Payouts received</h2>
          <div className="mt-3 space-y-3">{paidOut.map((p) => <div key={p.id} className="panel flex justify-between text-sm"><span>{new Date(p.paidAt).toLocaleDateString("en-IN")}</span><span className="font-bold">{inr(p.amount)}</span></div>)}</div>
        </>
      )}
    </div>
  );
}
