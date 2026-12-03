"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import WithBooking from "@/components/WithBooking";
import { CANCEL_REASONS, STATUSES, type FlowStatus } from "@/lib/data";
import { useApp, type Booking } from "@/lib/store";

function Form({ b }: { b: Booking }) {
  const router = useRouter();
  const { cancelBooking } = useApp();
  const [reason, setReason] = useState("");
  const idx = STATUSES.indexOf(b.status as FlowStatus);
  if (b.status === "Cancelled" || idx < 0 || idx >= 3)
    return <p className="mx-auto max-w-xl px-4 py-16">This booking can no longer be cancelled here. <Link className="underline" href={`/bookings/${b.id}`}>Back to booking</Link></p>;
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link href={`/bookings/${b.id}`} className="text-sm text-slate underline">← Booking {b.id}</Link>
      <h1 className="mt-3 text-3xl font-bold">Cancel booking</h1>
      <p className="mt-1 text-sm text-slate">Why are you cancelling? No payment has been taken, so there is nothing to refund.</p>
      <div className="mt-6 space-y-2">
        {CANCEL_REASONS.map((r) => <button key={r} className={`choice ${reason === r ? "choice-on" : ""}`} onClick={() => setReason(r)}>{r}</button>)}
      </div>
      <div className="mt-8 flex gap-3">
        <Link href={`/bookings/${b.id}`} className="btn btn-ghost">Keep booking</Link>
        <button className="btn btn-dark flex-1" disabled={!reason} onClick={() => { cancelBooking(b.id, reason); router.push(`/bookings/${b.id}`); }}>Cancel booking</button>
      </div>
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Form b={b} />}</WithBooking>; }
