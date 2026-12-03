"use client";
import { useState } from "react";
import { nextDays } from "@/lib/data";
import { useApp } from "@/lib/store";
import JobRow from "@/components/JobRow";

export default function Jobs() {
  const { tech, allBookings } = useApp();
  const [tab, setTab] = useState("Today");
  if (!tech) return null;
  const today = nextDays(1)[0];
  const mine = allBookings.filter((b) => b.technicianId === tech.id && b.status !== "Cancelled" && !b.techPending);
  const tabs: Record<string, typeof mine> = {
    Today: mine.filter((b) => b.date === today && b.status !== "Completed"),
    Upcoming: mine.filter((b) => b.date > today && b.status !== "Completed"),
    Earlier: mine.filter((b) => b.date < today && b.status !== "Completed"),
    Completed: mine.filter((b) => b.status === "Completed"),
  };
  return (
    <div>
      <h1 className="text-3xl font-bold">My jobs</h1>
      <div className="mt-5 flex gap-2 overflow-x-auto">{Object.keys(tabs).map((t) => <button key={t} className={`chip whitespace-nowrap ${tab === t ? "chip-on" : ""}`} onClick={() => setTab(t)}>{t} ({tabs[t].length})</button>)}</div>
      <div className="mt-6 space-y-3">
        {tabs[tab].length === 0 && <div className="panel text-center text-sm">No {tab.toLowerCase()} jobs.</div>}
        {tabs[tab].map((b) => <JobRow key={b.id} b={b} />)}
      </div>
    </div>
  );
}
