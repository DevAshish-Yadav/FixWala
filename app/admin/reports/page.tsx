"use client";
import { inr, STATUSES } from "@/lib/data";
import { billOf, earningOf, useApp } from "@/lib/store";

function Bars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <div className="space-y-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center gap-3 text-sm">
          <span className="w-40 shrink-0">{k}</span>
          <div className="h-4 flex-1 rounded bg-mist"><div className="h-4 rounded bg-volt" style={{ width: `${(v / max) * 100}%` }} /></div>
          <span className="w-8 text-right font-medium">{v}</span>
        </div>
      ))}
    </div>
  );
}

export default function Reports() {
  const { allBookings, technicians } = useApp();
  const paid = allBookings.filter((b) => b.payment);
  const revenue = paid.reduce((t, b) => t + b.payment!.amount, 0);
  const payoutShare = paid.reduce((t, b) => t + earningOf(b), 0);
  const ratings = allBookings.filter((b) => b.review).map((b) => b.review!.rating);
  const avg = ratings.length ? (ratings.reduce((a, c) => a + c, 0) / ratings.length).toFixed(1) : "–";
  const byService: Record<string, number> = {};
  allBookings.forEach((b) => (byService[b.serviceName] = (byService[b.serviceName] ?? 0) + 1));
  const cancelled = allBookings.filter((b) => b.status === "Cancelled").length;

  const cards: [string, string | number][] = [
    ["Total bookings", allBookings.length], ["Revenue", inr(revenue)], ["Technician share", inr(payoutShare)],
    ["Average rating", avg], ["Cancellation rate", allBookings.length ? `${Math.round((cancelled / allBookings.length) * 100)}%` : "–"],
  ];
  return (
    <div>
      <h1 className="text-3xl font-bold">Reports</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{cards.map(([k, v]) => <div key={k} className="panel"><p className="font-display text-2xl font-bold">{v}</p><p className="text-sm text-slate">{k}</p></div>)}</div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="panel"><h2 className="mb-4 font-bold">Bookings by status</h2>
          <Bars rows={[...STATUSES, "Cancelled"].map((s) => [s, allBookings.filter((b) => b.status === s).length] as [string, number])} /></section>
        <section className="panel"><h2 className="mb-4 font-bold">Bookings by service</h2>
          {Object.keys(byService).length ? <Bars rows={Object.entries(byService)} /> : <p className="text-sm text-slate">No bookings yet.</p>}</section>
      </div>

      <section className="panel mt-6 overflow-x-auto p-0">
        <h2 className="p-4 font-bold">Technician performance</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-y border-line text-slate"><tr><th className="p-3">Technician</th><th>Jobs done</th><th>Revenue handled</th><th>Rating</th></tr></thead>
          <tbody>
            {technicians.map((t) => {
              const jobs = allBookings.filter((b) => b.technicianId === t.id && b.status === "Completed");
              const r = jobs.filter((b) => b.review).map((b) => b.review!.rating);
              return (
                <tr key={t.id} className="border-b border-line last:border-0">
                  <td className="p-3 font-medium">{t.name}</td><td>{jobs.length}</td><td>{inr(jobs.reduce((s, b) => s + billOf(b).total, 0))}</td>
                  <td>{r.length ? (r.reduce((a, c) => a + c, 0) / r.length).toFixed(1) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
