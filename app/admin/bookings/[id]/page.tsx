"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate, getService, inr } from "@/lib/data";
import { billOf, useApp } from "@/lib/store";

export default function AdminBookingDetail() {
  const { id } = useParams<{ id: string }>();
  const { allBookings, users, technicians, assignTechnician, cancelBooking } = useApp();
  const [pick, setPick] = useState("");
  const b = allBookings.find((x) => x.id === id);
  if (!b) return <p>Booking not found. <Link className="underline" href="/admin/bookings">Back</Link></p>;

  const cat = getService(b.serviceId)?.category;
  const eligible = technicians.filter((t) => t.status === "Active" && (!cat || t.skills.includes(cat)));
  const assigned = technicians.find((t) => t.id === b.technicianId);
  const canAssign = !["Completed", "Cancelled"].includes(b.status) && (!b.technicianId || b.techPending);
  const bill = billOf(b);

  return (
    <div className="max-w-3xl">
      <Link href="/admin/bookings" className="text-sm text-slate underline">← All bookings</Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div><h1 className="text-3xl font-bold">{b.serviceName}</h1><p className="text-sm text-slate">Booking {b.id}</p></div>
        <StatusBadge status={b.status} />
      </div>

      <section className="panel mt-6 text-sm">
        <h2 className="font-bold">Customer and job</h2>
        <dl className="mt-3 divide-y divide-line">
          {[["Customer", `${users[b.phone] ?? "Customer"} · +91 ${b.phone}`], ["Problem", b.issue], ["Notes", b.notes || "None"], ["When", `${fmtDate(b.date)}, ${b.slot}`], ["Address", `${b.address.line}, ${b.address.pincode}`]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-2"><dt className="text-slate">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
          ))}
        </dl>
      </section>

      <section className="panel mt-4 text-sm">
        <h2 className="font-bold">Technician</h2>
        {assigned ? <p className="mt-2">{assigned.name} · +91 {assigned.phone}{b.techPending ? " · waiting for acceptance" : " · accepted"}</p> : <p className="mt-2 text-slate">Not assigned.</p>}
        {canAssign && (
          <div className="mt-3 flex gap-3">
            <select className="input" value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Choose a technician</option>
              {eligible.map((t) => <option key={t.id} value={t.id}>{t.name} · {t.area}{t.online ? "" : " (offline)"}</option>)}
            </select>
            <button className="btn btn-primary" disabled={!pick} onClick={() => { assignTechnician(b.id, pick); setPick(""); }}>{assigned ? "Reassign" : "Assign"}</button>
          </div>
        )}
        {canAssign && eligible.length === 0 && <p className="mt-2 text-red-700">No active technician has the skill for this service.</p>}
      </section>

      <section className="panel mt-4 text-sm">
        <h2 className="font-bold">Bill and payment</h2>
        <div className="mt-2 space-y-1">
          <div className="flex justify-between"><span>Visiting charge</span><span>{inr(bill.visit)}</span></div>
          {bill.extras > 0 && <div className="flex justify-between"><span>Approved extras</span><span>{inr(bill.extras)}</span></div>}
          {bill.discount > 0 && <div className="flex justify-between"><span>Coupon {b.coupon?.code}</span><span>− {inr(bill.discount)}</span></div>}
          <div className="flex justify-between border-t border-line pt-2 font-bold"><span>Total</span><span>{inr(bill.total)}</span></div>
          <p className="text-slate">{b.payment ? `Paid by ${b.payment.method === "Online" ? `online (${b.payment.txnId})` : "cash"} on ${new Date(b.payment.paidAt).toLocaleDateString("en-IN")}.` : "Not paid yet."}</p>
        </div>
      </section>

      {b.review && <section className="panel mt-4 text-sm"><h2 className="font-bold">Customer review</h2><p className="mt-1 text-lg">{"★".repeat(b.review.rating)}{"☆".repeat(5 - b.review.rating)}</p><p className="text-slate">{b.review.comment}</p></section>}

      {!["Completed", "Cancelled"].includes(b.status) && (
        <button className="btn btn-ghost mt-6" onClick={() => confirm("Cancel this booking for the customer?") && cancelBooking(b.id, "Cancelled by admin")}>Cancel booking</button>
      )}
    </div>
  );
}
