"use client";
import Link from "next/link";
import { useState } from "react";
import BookingCard from "@/components/BookingCard";
import RequireLogin from "@/components/RequireLogin";
import { useApp } from "@/lib/store";

const tabs: Record<string, string[]> = {
  Upcoming: ["Requested", "Confirmed", "Technician Assigned"],
  Ongoing: ["On the Way", "Reached", "In Progress"],
  Completed: ["Completed"],
  Cancelled: ["Cancelled"],
};

function Inner() {
  const { bookings } = useApp();
  const [tab, setTab] = useState("Upcoming");
  const list = bookings.filter((b) => tabs[tab].includes(b.status));
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">My bookings</h1>
      <div className="mt-5 flex gap-2 overflow-x-auto">
        {Object.keys(tabs).map((t) => <button key={t} className={`chip whitespace-nowrap ${tab === t ? "chip-on" : ""}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <div className="mt-6 space-y-4">
        {list.length ? list.map((b) => <BookingCard key={b.id} b={b} />) : (
          <div className="panel text-center">
            <p>No {tab.toLowerCase()} bookings.</p>
            {tab === "Upcoming" && <Link href="/services" className="btn btn-primary mt-3">Book a service</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
