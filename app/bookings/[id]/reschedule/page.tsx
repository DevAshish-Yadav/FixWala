"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import WithBooking from "@/components/WithBooking";
import { fmtDate, nextDays, SLOTS, STATUSES, type FlowStatus } from "@/lib/data";
import { useApp, type Booking } from "@/lib/store";

function Form({ b }: { b: Booking }) {
  const router = useRouter();
  const { rescheduleBooking } = useApp();
  const days = useMemo(() => nextDays(7), []);
  const [date, setDate] = useState(b.date);
  const [slot, setSlot] = useState(b.slot);
  const idx = STATUSES.indexOf(b.status as FlowStatus);
  const used = b.rescheduleCount ?? 0;

  if (b.status === "Cancelled" || idx < 0 || idx >= 3)
    return <p className="mx-auto max-w-xl px-4 py-16">This booking can no longer be rescheduled. <Link className="underline" href={`/bookings/${b.id}`}>Back to booking</Link></p>;
  if (used >= 2)
    return <p className="mx-auto max-w-xl px-4 py-16">You have used both reschedules for this booking. You can cancel and book again. <Link className="underline" href={`/bookings/${b.id}`}>Back to booking</Link></p>;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link href={`/bookings/${b.id}`} className="text-sm text-slate underline">← Booking {b.id}</Link>
      <h1 className="mt-3 text-3xl font-bold">Reschedule booking</h1>
      <p className="mt-1 text-sm text-slate">Current slot: {fmtDate(b.date)}, {b.slot}. You can reschedule {2 - used} more time(s), until the technician is on the way.</p>
      <div className="mt-6 flex flex-wrap gap-2">{days.map((d) => <button key={d} className={`chip ${date === d ? "chip-on" : ""}`} onClick={() => setDate(d)}>{fmtDate(d)}</button>)}</div>
      <div className="mt-4 flex flex-wrap gap-2">{SLOTS.map((s) => <button key={s} className={`chip ${slot === s ? "chip-on" : ""}`} onClick={() => setSlot(s)}>{s}</button>)}</div>
      <button className="btn btn-primary mt-8 w-full" disabled={date === b.date && slot === b.slot}
        onClick={() => { rescheduleBooking(b.id, date, slot); router.push(`/bookings/${b.id}`); }}>Save new time</button>
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Form b={b} />}</WithBooking>; }
