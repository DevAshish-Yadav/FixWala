"use client";
import Link from "next/link";
import WithBooking from "@/components/WithBooking";
import { BRAND, fmtDate, inr } from "@/lib/data";
import { billOf, useApp, type Booking } from "@/lib/store";

function Invoice({ b }: { b: Booking }) {
  const { user } = useApp();
  const bill = billOf(b);
  if (!b.payment)
    return <p className="mx-auto max-w-xl px-4 py-16">The invoice is available after payment. <Link className="underline" href={`/bookings/${b.id}`}>Back to booking</Link></p>;
  const row = "flex justify-between py-2";
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex justify-between print:hidden">
        <Link href={`/bookings/${b.id}`} className="text-sm text-slate underline">← Booking {b.id}</Link>
        <button className="btn btn-dark px-4 py-2 text-sm" onClick={() => window.print()}>Download or print</button>
      </div>
      <div className="panel mt-4 p-8">
        <div className="flex justify-between">
          <div><h1 className="text-2xl font-bold">{BRAND}</h1><p className="text-sm text-slate">Tax invoice</p></div>
          <div className="text-right text-sm"><p className="font-semibold">Invoice INV-{b.id}</p><p className="text-slate">{new Date(b.payment.paidAt).toLocaleDateString("en-IN")}</p></div>
        </div>
        <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div><p className="text-slate">Billed to</p><p className="font-medium">{user?.name}</p><p>+91 {user?.phone}</p><p>{b.address.line}, {b.address.pincode}</p></div>
          <div><p className="text-slate">Service</p><p className="font-medium">{b.serviceName}</p><p>{b.issue}</p><p>{fmtDate(b.date)}, {b.slot}</p></div>
        </div>
        <div className="mt-6 divide-y divide-line border-y border-line text-sm">
          <div className={row}><span>Visiting charge</span><span>{inr(bill.visit)}</span></div>
          {(b.extras ?? []).filter((e) => e.status === "Approved").map((e) => <div key={e.id} className={row}><span>{e.item}</span><span>{inr(e.price)}</span></div>)}
          {bill.discount > 0 && <div className={`${row} text-green-700`}><span>Coupon {b.coupon?.code}</span><span>− {inr(bill.discount)}</span></div>}
          <div className={`${row} text-base font-bold`}><span>Total paid</span><span>{inr(bill.total)}</span></div>
        </div>
        <p className="mt-4 text-sm text-slate">Paid by {b.payment.method === "Online" ? `online payment (${b.payment.txnId})` : "cash"}.</p>
        <p className="mt-6 rounded-lg bg-mist p-3 text-sm">30-day service warranty on this repair, valid until {new Date(new Date(b.payment.paidAt).getTime() + 30 * 864e5).toLocaleDateString("en-IN")}.</p>
      </div>
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Invoice b={b} />}</WithBooking>; }
