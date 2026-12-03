"use client";
import Link from "next/link";
import { fmtDate, inr, nextDays } from "@/lib/data";
import { earningOf, useApp } from "@/lib/store";
import JobRow from "@/components/JobRow";

export default function TechnicianDashboard() {
  const { tech, allBookings, payouts, setOnline, acceptJob, rejectJob } = useApp();
  if (!tech) return null;
  const mine = allBookings.filter((b) => b.technicianId === tech.id && b.status !== "Cancelled");
  const requests = mine.filter((b) => b.techPending);
  const today = nextDays(1)[0];
  const todays = mine.filter((b) => !b.techPending && b.date === today && b.status !== "Completed");
  const earned = mine.reduce((t, b) => t + earningOf(b), 0);
  const pending = earned - payouts.filter((p) => p.techId === tech.id).reduce((t, p) => t + p.amount, 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Hello, {tech.name.split(" ")[0]}</h1>
        <button role="switch" aria-checked={tech.online} className={`chip ${tech.online ? "chip-on" : ""}`} onClick={() => setOnline(tech.id, !tech.online)}>{tech.online ? "Online" : "Offline"}</button>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        {[["New requests", requests.length], ["Today", todays.length], ["To be paid", inr(pending)]].map(([k, v]) => (
          <div key={k} className="panel"><p className="font-display text-2xl font-bold">{v}</p><p className="text-xs text-slate">{k}</p></div>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">New job requests</h2>
      <div className="mt-3 space-y-3">
        {requests.length === 0 && <div className="panel text-center text-sm">No new requests.</div>}
        {requests.map((b) => (
          <div key={b.id} className="panel">
            <p className="font-bold">{b.serviceName}</p><p className="text-sm text-slate">{b.issue}</p>
            <p className="mt-2 text-sm">{fmtDate(b.date)}, {b.slot}</p><p className="text-xs text-slate">{b.address.line}, {b.address.pincode}</p>
            <div className="mt-3 flex gap-3">
              <button className="btn btn-ghost flex-1" onClick={() => rejectJob(b.id)}>Reject</button>
              <button className="btn btn-primary flex-1" onClick={() => acceptJob(b.id)}>Accept</button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">Today&apos;s jobs</h2>
      <div className="mt-3 space-y-3">
        {todays.length === 0 && <div className="panel text-center text-sm">No jobs scheduled for today.</div>}
        {todays.map((b) => <JobRow key={b.id} b={b} />)}
      </div>
    </div>
  );
}
