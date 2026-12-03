"use client";
import Link from "next/link";
import BookingCard from "@/components/BookingCard";
import RequireLogin from "@/components/RequireLogin";
import ServiceCard from "@/components/ServiceCard";
import { services } from "@/lib/data";
import { useApp } from "@/lib/store";

function Inner() {
  const { user, bookings } = useApp();
  const active = bookings.filter((b) => b.status !== "Completed" && b.status !== "Cancelled");
  const past = bookings.filter((b) => b.status === "Completed" || b.status === "Cancelled");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Hello, {user?.name.split(" ")[0]}</h1>

      <h2 className="mt-8 text-xl font-bold">Your current bookings</h2>
      {active.length ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">{active.map((b) => <BookingCard key={b.id} b={b} />)}</div>
      ) : (
        <div className="panel mt-4 text-center">
          <p className="font-medium">No active bookings.</p>
          <Link href="/services" className="btn btn-primary mt-3">Book a service</Link>
        </div>
      )}

      <h2 className="mt-10 text-xl font-bold">Book again</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0, 3).map((s) => <ServiceCard key={s.id} s={s} />)}</div>

      {past.length > 0 && (
        <>
          <div className="mt-10 flex items-center justify-between"><h2 className="text-xl font-bold">Recent history</h2><Link href="/bookings" className="text-sm underline">View all</Link></div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">{past.slice(0, 2).map((b) => <BookingCard key={b.id} b={b} />)}</div>
        </>
      )}
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
