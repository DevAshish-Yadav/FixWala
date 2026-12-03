"use client";
import { useState } from "react";
import RequireLogin from "@/components/RequireLogin";
import { inr } from "@/lib/data";
import { useApp } from "@/lib/store";

const subjects = ["Technician behavior", "Overcharged", "Work not done properly", "Payment problem", "Other"];
const tone: Record<string, string> = { Open: "bg-orange-100 text-orange-800", "In review": "bg-blue-100 text-blue-800", Resolved: "bg-green-100 text-green-800", Refunded: "bg-green-100 text-green-800" };

function Inner() {
  const { bookings, complaints, raiseComplaint } = useApp();
  const [bookingId, setBookingId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!subject) return setErr("Choose what the complaint is about.");
    if (message.trim().length < 10) return setErr("Describe the problem in at least 10 characters.");
    raiseComplaint({ bookingId: bookingId || undefined, subject, message: message.trim() });
    setSubject(""); setMessage(""); setBookingId(""); setErr(""); setSent(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Help and complaints</h1>
      <div className="panel mt-6 space-y-3">
        <h2 className="font-bold">Raise a complaint</h2>
        <select className="input" value={bookingId} onChange={(e) => setBookingId(e.target.value)}>
          <option value="">Not about a specific booking</option>
          {bookings.map((b) => <option key={b.id} value={b.id}>{b.serviceName} · {b.id}</option>)}
        </select>
        <div className="flex flex-wrap gap-2">{subjects.map((s) => <button key={s} className={`chip ${subject === s ? "chip-on" : ""}`} onClick={() => setSubject(s)}>{s}</button>)}</div>
        <textarea className="input" rows={4} placeholder="What happened?" value={message} onChange={(e) => { setMessage(e.target.value); setSent(false); }} />
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        {sent && <p className="text-sm text-green-700">Complaint sent. We will update you in notifications.</p>}
        <button className="btn btn-primary w-full" onClick={submit}>Send complaint</button>
      </div>

      <h2 className="mt-10 text-xl font-bold">My complaints</h2>
      <div className="mt-3 space-y-3">
        {complaints.length === 0 && <div className="panel text-center">No complaints raised.</div>}
        {complaints.map((c) => (
          <div key={c.id} className="panel text-sm">
            <div className="flex items-start justify-between gap-3">
              <div><p className="font-bold">{c.subject}</p><p className="text-xs text-slate">{c.id}{c.bookingId ? ` · Booking ${c.bookingId}` : ""}</p></div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone[c.status]}`}>{c.status}</span>
            </div>
            <p className="mt-2 text-slate">{c.message}</p>
            {c.reply && <p className="mt-3 rounded-lg bg-mist p-3"><span className="font-medium">Reply: </span>{c.reply}</p>}
            {c.refund ? <p className="mt-2 font-medium text-green-700">Refund of {inr(c.refund)} approved.</p> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
