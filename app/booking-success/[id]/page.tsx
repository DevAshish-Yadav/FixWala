"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import RequireLogin from "@/components/RequireLogin";
import { fmtDate } from "@/lib/data";
import { useApp } from "@/lib/store";

function Inner() {
  const { id } = useParams<{ id: string }>();
  const { bookings } = useApp();
  const b = bookings.find((x) => x.id === id);
  if (!b) return <p className="mx-auto max-w-xl px-4 py-16">Booking not found. <Link className="underline" href="/bookings">See your bookings</Link></p>;
  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-volt text-2xl">✓</div>
      <h1 className="mt-4 text-3xl font-bold">Booking confirmed</h1>
      <p className="mt-1 text-slate">Booking ID <span className="font-semibold text-ink">{b.id}</span></p>
      <div className="panel mt-6 text-left text-sm">
        <p className="font-bold">{b.serviceName}</p>
        <p className="text-slate">{b.issue}</p>
        <p className="mt-3">{fmtDate(b.date)}, {b.slot}</p>
        <p className="text-slate">{b.address.line}, {b.address.pincode}</p>
      </div>
      <p className="mt-4 text-sm text-slate">We will assign a technician and update the status on your booking page.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link className="btn btn-primary" href={`/bookings/${b.id}`}>Track booking</Link>
        <Link className="btn btn-ghost" href="/dashboard">Go to dashboard</Link>
      </div>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
