"use client";
import Link from "next/link";
import WithBooking from "@/components/WithBooking";
import { inr } from "@/lib/data";
import { billOf, useApp, type Booking } from "@/lib/store";

function Quote({ b }: { b: Booking }) {
  const { respondExtra } = useApp();
  const extras = b.extras ?? [];
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link href={`/bookings/${b.id}`} className="text-sm text-slate underline">← Booking {b.id}</Link>
      <h1 className="mt-3 text-3xl font-bold">Extra work quote</h1>
      <p className="mt-1 text-sm text-slate">The technician starts this work only after you approve it.</p>
      <div className="mt-6 space-y-3">
        {extras.length === 0 && <div className="panel text-center">No extra work has been quoted.</div>}
        {extras.map((e) => (
          <div key={e.id} className="panel">
            <div className="flex items-center justify-between gap-3">
              <div><p className="font-bold">{e.item}</p><p className="text-sm text-slate">{inr(e.price)}</p></div>
              {e.status !== "Pending" && <span className={`text-sm font-semibold ${e.status === "Approved" ? "text-green-700" : "text-red-700"}`}>{e.status}</span>}
            </div>
            {e.status === "Pending" && (
              <div className="mt-3 flex gap-3">
                <button className="btn btn-ghost flex-1" onClick={() => respondExtra(b.id, e.id, false)}>Reject</button>
                <button className="btn btn-primary flex-1" onClick={() => respondExtra(b.id, e.id, true)}>Approve</button>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mt-6 text-right font-bold">Bill so far: {inr(billOf(b).total)}</p>
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Quote b={b} />}</WithBooking>; }
