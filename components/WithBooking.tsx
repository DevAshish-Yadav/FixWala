"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import RequireLogin from "./RequireLogin";
import { useApp, type Booking } from "@/lib/store";

function Inner({ children }: { children: (b: Booking) => ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { bookings } = useApp();
  const b = bookings.find((x) => x.id === id);
  if (!b) return <p className="mx-auto max-w-3xl px-4 py-16">Booking not found. <Link className="underline" href="/bookings">Back to bookings</Link></p>;
  return <>{children(b)}</>;
}

// Login gate + booking lookup for every /bookings/[id]/... screen.
export default function WithBooking({ children }: { children: (b: Booking) => ReactNode }) {
  return <RequireLogin><Inner>{children}</Inner></RequireLogin>;
}
