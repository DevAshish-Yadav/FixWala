"use client";
import Link from "next/link";
import RequireLogin from "@/components/RequireLogin";
import { fmtDate, inr } from "@/lib/data";
import { billOf, useApp } from "@/lib/store";

function Inner() {
  const { bookings } = useApp();
  const due = bookings.filter((b) => b.status === "Completed" && !b.payment);
  const paid = bookings.filter((b) => b.payment).sort((a, b) => b.payment!.paidAt.localeCompare(a.payment!.paidAt));
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Payments</h1>
      {due.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-bold">Payment due</h2>
          <div className="mt-3 space-y-3">
            {due.map((b) => (
              <div key={b.id} className="panel flex items-center justify-between gap-3">
                <div><p className="font-bold">{b.serviceName}</p><p className="text-sm text-slate">{fmtDate(b.date)} · {inr(billOf(b).total)}</p></div>
                <Link href={`/bookings/${b.id}/pay`} className="btn btn-primary">Pay now</Link>
              </div>
            ))}
          </div>
        </>
      )}
      <h2 className="mt-8 text-xl font-bold">Payment history</h2>
      <div className="mt-3 space-y-3">
        {paid.length === 0 && <div className="panel text-center">No payments yet. Paid bookings and invoices appear here.</div>}
        {paid.map((b) => (
          <div key={b.id} className="panel flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">{b.serviceName}</p>
              <p className="text-sm text-slate">{new Date(b.payment!.paidAt).toLocaleDateString("en-IN")} · {b.payment!.method === "Online" ? "Online" : "Cash"} · {b.id}</p>
            </div>
            <div className="text-right"><p className="font-bold">{inr(b.payment!.amount)}</p><Link href={`/bookings/${b.id}/invoice`} className="text-sm underline">Invoice</Link></div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
