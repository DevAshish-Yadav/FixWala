"use client";
import Link from "next/link";
import { useState } from "react";
import WithBooking from "@/components/WithBooking";
import { inr } from "@/lib/data";
import { billOf, useApp, type Booking } from "@/lib/store";

function Pay({ b }: { b: Booking }) {
  const { payBooking } = useApp();
  const [method, setMethod] = useState<"Online" | "Cash">("Online");
  const [phase, setPhase] = useState<"choose" | "processing" | "success" | "failed">("choose");
  const [failDemo, setFailDemo] = useState(false);
  const [txn, setTxn] = useState<string | undefined>();
  const bill = billOf(b);
  const back = <Link href={`/bookings/${b.id}`} className="text-sm text-slate underline">← Booking {b.id}</Link>;

  if (phase === "success" || (b.payment && phase === "choose"))
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-volt text-2xl">✓</div>
        <h1 className="mt-4 text-3xl font-bold">{b.payment && phase === "choose" ? "Already paid" : "Payment received"}</h1>
        <p className="mt-1 text-slate">{inr(b.payment?.amount ?? bill.total)} paid by {(b.payment?.method ?? method) === "Online" ? "online payment" : "cash"}.</p>
        {(txn ?? b.payment?.txnId) && <p className="text-sm text-slate">Transaction ID {txn ?? b.payment?.txnId}</p>}
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/bookings/${b.id}/invoice`} className="btn btn-dark">View invoice</Link>
          <Link href={`/bookings/${b.id}/review`} className="btn btn-primary">Rate your service</Link>
        </div>
      </div>
    );

  if (b.status !== "Completed")
    return <div className="mx-auto max-w-md px-4 py-16">{back}<p className="mt-4">Payment opens when the service is completed.</p></div>;

  if (phase === "failed")
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <h1 className="text-3xl font-bold">Payment failed</h1>
        <p className="mt-2 text-slate">No money was taken. Try again, or pay cash to the technician.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button className="btn btn-primary" onClick={() => { setFailDemo(false); setPhase("choose"); }}>Try again</button>
          <button className="btn btn-ghost" onClick={() => { setMethod("Cash"); setPhase("choose"); }}>Pay cash instead</button>
        </div>
      </div>
    );

  const pay = () => {
    if (method === "Cash") { payBooking(b.id, "Cash"); setPhase("success"); return; }
    setPhase("processing");
    setTimeout(() => {
      if (failDemo) return setPhase("failed");
      setTxn(payBooking(b.id, "Online")); setPhase("success");
    }, 1500);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      {back}
      <h1 className="mt-3 text-3xl font-bold">Pay for your service</h1>
      <p className="mt-1 font-display text-4xl font-bold">{inr(bill.total)}</p>
      <div className="mt-6 space-y-2">
        <button className={`choice ${method === "Online" ? "choice-on" : ""}`} onClick={() => setMethod("Online")}><span><span className="block font-semibold">Pay online</span><span className="text-sm text-slate">UPI, card or net banking</span></span></button>
        <button className={`choice ${method === "Cash" ? "choice-on" : ""}`} onClick={() => setMethod("Cash")}><span><span className="block font-semibold">Pay cash</span><span className="text-sm text-slate">Hand the amount to the technician</span></span></button>
      </div>
      {method === "Online" && (
        <label className="mt-4 flex items-center gap-2 text-xs text-slate">
          <input type="checkbox" checked={failDemo} onChange={(e) => setFailDemo(e.target.checked)} /> Demo: make this payment fail. Connect Razorpay here later.
        </label>
      )}
      <button className="btn btn-primary mt-6 w-full" disabled={phase === "processing"} onClick={pay}>
        {phase === "processing" ? "Processing…" : method === "Online" ? `Pay ${inr(bill.total)}` : "Confirm cash payment"}
      </button>
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Pay b={b} />}</WithBooking>; }
