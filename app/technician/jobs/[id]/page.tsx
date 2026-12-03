"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { fmtDate, inr } from "@/lib/data";
import { billOf, useApp } from "@/lib/store";

const actionLabel: Record<string, string> = {
  "Technician Assigned": "I am on the way", "On the Way": "I have reached", Reached: "Start work", "In Progress": "Complete job",
};

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { tech, allBookings, users, acceptJob, rejectJob, advanceStatus, addExtra, payBooking } = useApp();
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const b = allBookings.find((x) => x.id === id);
  if (!tech) return null;
  if (!b || b.technicianId !== tech.id) return <p>Job not found. <Link className="underline" href="/technician/jobs">Back to jobs</Link></p>;

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.address.line} ${b.address.pincode}`)}`;
  const bill = billOf(b);
  const cancelled = b.status === "Cancelled";
  const canQuote = b.status === "Reached" || b.status === "In Progress";

  return (
    <div>
      <Link href="/technician/jobs" className="text-sm text-slate underline">← Jobs</Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div><h1 className="text-3xl font-bold">{b.serviceName}</h1><p className="text-sm text-slate">Booking {b.id}</p></div>
        <span className="chip">{b.status}</span>
      </div>

      <section className="panel mt-6 text-sm">
        <p className="font-bold">{users[b.phone] ?? "Customer"}</p>
        <p className="mt-1">{b.issue}</p>{b.notes && <p className="text-slate">Note: {b.notes}</p>}
        <p className="mt-2">{fmtDate(b.date)}, {b.slot}</p>
        <p className="text-slate">{b.address.line}, {b.address.pincode}</p>
        <div className="mt-4 flex gap-3">
          <a className="btn btn-dark flex-1" href={mapUrl} target="_blank" rel="noreferrer">Navigate</a>
          <a className="btn btn-ghost flex-1" href={`tel:+91${b.phone}`}>Call customer</a>
        </div>
      </section>

      {b.techPending && (
        <div className="mt-4 flex gap-3">
          <button className="btn btn-ghost flex-1" onClick={() => rejectJob(b.id)}>Reject</button>
          <button className="btn btn-primary flex-1" onClick={() => acceptJob(b.id)}>Accept job</button>
        </div>
      )}
      {cancelled && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">The customer cancelled this booking.</p>}

      {!b.techPending && !cancelled && actionLabel[b.status] && (
        <button className="btn btn-primary mt-4 w-full" onClick={() => advanceStatus(b.id)}>{actionLabel[b.status]}</button>
      )}

      {canQuote && (
        <section className="panel mt-4">
          <h2 className="font-bold">Extra work or parts</h2>
          <p className="text-sm text-slate">The customer must approve before you start.</p>
          <div className="mt-3 flex gap-2">
            <input className="input" placeholder="Item or work" value={item} onChange={(e) => setItem(e.target.value)} />
            <input className="input w-28" inputMode="numeric" placeholder="₹" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} />
          </div>
          <button className="btn btn-dark mt-3 w-full" disabled={!item.trim() || !price} onClick={() => { addExtra(b.id, item.trim(), Number(price)); setItem(""); setPrice(""); }}>Send quote to customer</button>
        </section>
      )}
      {(b.extras ?? []).length > 0 && (
        <section className="panel mt-4 text-sm">
          <h2 className="font-bold">Quotes</h2>
          {(b.extras ?? []).map((e) => <div key={e.id} className="mt-2 flex justify-between"><span>{e.item} · {inr(e.price)}</span><span className="font-medium">{e.status}</span></div>)}
        </section>
      )}

      {b.status === "Completed" && (
        <section className="panel mt-4 text-sm">
          <h2 className="font-bold">Payment</h2>
          {b.payment ? <p className="mt-1">Paid {inr(b.payment.amount)} by {b.payment.method === "Online" ? "online payment" : "cash"}.</p> : (
            <>
              <p className="mt-1">Amount to collect: <span className="font-bold">{inr(bill.total)}</span>. The customer can also pay online from the app.</p>
              <button className="btn btn-primary mt-3 w-full" onClick={() => payBooking(b.id, "Cash")}>Cash received</button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
