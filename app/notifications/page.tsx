"use client";
import Link from "next/link";
import { useEffect } from "react";
import RequireLogin from "@/components/RequireLogin";
import { useApp } from "@/lib/store";

function Inner() {
  const { ready, notes, unread, markNotesRead } = useApp();
  useEffect(() => {
    if (ready && unread > 0) markNotesRead();
  }, [ready, unread, markNotesRead]);
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifications</h1>
        {unread > 0 && <button className="text-sm underline" onClick={markNotesRead}>Mark all as read</button>}
      </div>
      <div className="mt-6 space-y-3">
        {notes.length === 0 && <div className="panel text-center">No notifications yet. Booking updates appear here.</div>}
        {notes.map((n) => {
          const body = (
            <div className={`panel ${n.read ? "" : "border-volt-dark bg-volt/10"}`}>
              <p className="text-sm">{n.text}</p>
              <p className="mt-1 text-xs text-slate">{new Date(n.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
          );
          return n.bookingId ? <Link key={n.id} href={`/bookings/${n.bookingId}`} className="block">{body}</Link> : <div key={n.id}>{body}</div>;
        })}
      </div>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
