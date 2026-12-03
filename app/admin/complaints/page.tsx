"use client";
import Link from "next/link";
import { useState } from "react";
import { inr } from "@/lib/data";
import { billOf, useApp, type Complaint } from "@/lib/store";

function Row({ c }: { c: Complaint }) {
  const { users, allBookings, updateComplaint } = useApp();
  const [reply, setReply] = useState(c.reply ?? "");
  const [refund, setRefund] = useState("");
  const b = allBookings.find((x) => x.id === c.bookingId);
  const max = b?.payment ? billOf(b).total : 0;
  const refundNum = Number(refund);
  return (
    <div className="panel text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="font-bold">{c.subject}</p>
          <p className="text-xs text-slate">{c.id} · {users[c.phone] ?? c.phone}{b && <> · <Link className="underline" href={`/admin/bookings/${b.id}`}>Booking {b.id}</Link></>}</p></div>
        <select className="input w-auto py-2" value={c.status} onChange={(e) => updateComplaint(c.id, { status: e.target.value as Complaint["status"] })}>
          {["Open", "In review", "Resolved", "Refunded"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p className="mt-2 text-slate">{c.message}</p>
      <textarea className="input mt-3" rows={2} placeholder="Reply to the customer" value={reply} onChange={(e) => setReply(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button className="btn btn-dark px-4 py-2" disabled={!reply.trim() || reply === c.reply} onClick={() => updateComplaint(c.id, { reply: reply.trim(), status: c.status === "Open" ? "In review" : c.status })}>Send reply</button>
        {c.refund ? <span className="font-medium text-green-700">Refunded {inr(c.refund)}</span> : max > 0 && (
          <>
            <input className="input w-32 py-2" inputMode="numeric" placeholder={`Refund (max ${max})`} value={refund} onChange={(e) => setRefund(e.target.value.replace(/\D/g, ""))} />
            <button className="btn btn-ghost px-4 py-2" disabled={!refundNum || refundNum > max} onClick={() => updateComplaint(c.id, { refund: refundNum, status: "Refunded" })}>Issue refund</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminComplaints() {
  const { allComplaints } = useApp();
  return (
    <div>
      <h1 className="text-3xl font-bold">Complaints and refunds</h1>
      <div className="mt-6 space-y-3">
        {allComplaints.length === 0 && <div className="panel text-center text-sm">No complaints.</div>}
        {allComplaints.map((c) => <Row key={c.id} c={c} />)}
      </div>
      <p className="mt-4 text-xs text-slate">A refund here records the decision. Send the money back through your payment gateway.</p>
    </div>
  );
}
