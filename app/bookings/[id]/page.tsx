"use client";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import WithBooking from "@/components/WithBooking";
import { fmtDate, inr, STATUSES, type FlowStatus } from "@/lib/data";
import { billOf, useApp, type Booking } from "@/lib/store";

function Details({ b }: { b: Booking }) {
  const { advanceStatus, addDemoExtra } = useApp();
  const cancelled = b.status === "Cancelled";
  const idx = cancelled ? -1 : STATUSES.indexOf(b.status as FlowStatus);
  const done = b.status === "Completed";
  const early = !cancelled && idx >= 0 && idx < 3;
  const pending = (b.extras ?? []).filter((e) => e.status === "Pending");
  const bill = billOf(b);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/bookings" className="text-sm text-slate underline">← My bookings</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold">{b.serviceName}</h1><p className="text-sm text-slate">Booking ID {b.id}</p></div>
        <StatusBadge status={b.status} />
      </div>

      {pending.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-volt-dark bg-volt/20 p-4">
          <p className="font-medium">The technician sent an extra quote for your approval.</p>
          <Link href={`/bookings/${b.id}/extra`} className="btn btn-dark">Review quote</Link>
        </div>
      )}
      {done && !b.payment && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-volt-dark bg-volt/20 p-4">
          <p className="font-medium">Service completed. Amount due: {inr(bill.total)}</p>
          <Link href={`/bookings/${b.id}/pay`} className="btn btn-dark">Pay now</Link>
        </div>
      )}
      {cancelled && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">Cancelled{b.cancelReason ? `: ${b.cancelReason}` : ""}. No payment was taken.</p>}

      {!cancelled && (
        <section className="panel mt-6">
          <h2 className="font-bold">Track booking</h2>
          <ol className="mt-4">
            {STATUSES.map((s, i) => (
              <li key={s} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={`h-4 w-4 rounded-full border-2 ${i <= idx ? "border-ink bg-volt" : "border-line bg-white"}`} />
                  {i < STATUSES.length - 1 && <span className={`h-6 w-0.5 ${i < idx ? "bg-ink" : "bg-line"}`} />}
                </div>
                <p className={`-mt-1 text-sm ${i === idx ? "font-bold" : i < idx ? "" : "text-slate"}`}>{s}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {b.technician && !cancelled && (
        <section className="panel mt-4 flex items-center justify-between gap-3">
          <div><p className="text-sm text-slate">Your technician</p><p className="font-bold">{b.technician.name}</p></div>
          <a className="btn btn-dark" href={`tel:${b.technician.phone.replace(/\s/g, "")}`}>Call</a>
        </section>
      )}

      <section className="panel mt-4">
        <h2 className="font-bold">Details</h2>
        <dl className="mt-3 divide-y divide-line text-sm">
          {[["Problem", b.issue], ["When", `${fmtDate(b.date)}, ${b.slot}`], ["Address", `${b.address.line}, ${b.address.pincode}`], ["Notes", b.notes || "None"]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-2"><dt className="text-slate">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
          ))}
        </dl>
      </section>

      <section className="panel mt-4 text-sm">
        <h2 className="font-bold">Bill</h2>
        <div className="mt-3 space-y-2">
          <div className="flex justify-between"><span>Visiting charge</span><span>{inr(bill.visit)}</span></div>
          {(b.extras ?? []).filter((e) => e.status === "Approved").map((e) => (
            <div key={e.id} className="flex justify-between"><span>{e.item}</span><span>{inr(e.price)}</span></div>
          ))}
          {bill.discount > 0 && <div className="flex justify-between text-green-700"><span>Coupon {b.coupon?.code}</span><span>− {inr(bill.discount)}</span></div>}
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><span>Total</span><span>{inr(bill.total)}</span></div>
          <p className="text-xs text-slate">{b.payment ? `Paid by ${b.payment.method === "Online" ? "online payment" : "cash"}.` : "Pay after the service, by cash or online."}</p>
        </div>
      </section>

      {b.review && (
        <section className="panel mt-4 text-sm">
          <h2 className="font-bold">Your review</h2>
          <p className="mt-1 text-lg" aria-label={`${b.review.rating} out of 5 stars`}>{"★".repeat(b.review.rating)}{"☆".repeat(5 - b.review.rating)}</p>
          {b.review.comment && <p className="text-slate">{b.review.comment}</p>}
        </section>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {early && <Link href={`/bookings/${b.id}/reschedule`} className="btn btn-ghost">Reschedule</Link>}
        {early && <Link href={`/bookings/${b.id}/cancel`} className="btn btn-ghost">Cancel booking</Link>}
        {b.payment && <Link href={`/bookings/${b.id}/invoice`} className="btn btn-dark">View invoice</Link>}
        {done && b.payment && !b.review && <Link href={`/bookings/${b.id}/review`} className="btn btn-primary">Rate your service</Link>}
        {done && <Link href={`/book/${b.serviceId}`} className="btn btn-ghost">Book again</Link>}
      </div>

      {!cancelled && !done && (
        <div className="mt-8 flex flex-wrap gap-3 rounded-xl border border-dashed border-line p-4">
          <p className="w-full text-xs text-slate">Demo controls. These actions come from the technician app and admin in production.</p>
          <button className="btn btn-ghost" onClick={() => advanceStatus(b.id)}>Move to next status</button>
          {b.status === "In Progress" && <button className="btn btn-ghost" onClick={() => addDemoExtra(b.id)}>Technician sends extra quote</button>}
        </div>
      )}
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Details b={b} />}</WithBooking>; }
