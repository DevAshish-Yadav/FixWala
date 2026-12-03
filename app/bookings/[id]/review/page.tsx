"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import WithBooking from "@/components/WithBooking";
import { useApp, type Booking } from "@/lib/store";

const labels = ["Poor", "Fair", "Good", "Very good", "Excellent"];

function Form({ b }: { b: Booking }) {
  const router = useRouter();
  const { submitReview } = useApp();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  if (b.status !== "Completed")
    return <p className="mx-auto max-w-xl px-4 py-16">You can rate the service after it is completed. <Link className="underline" href={`/bookings/${b.id}`}>Back to booking</Link></p>;
  if (b.review)
    return <p className="mx-auto max-w-xl px-4 py-16">You already reviewed this booking. <Link className="underline" href={`/bookings/${b.id}`}>Back to booking</Link></p>;
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link href={`/bookings/${b.id}`} className="text-sm text-slate underline">← Booking {b.id}</Link>
      <h1 className="mt-3 text-3xl font-bold">How was your {b.serviceName.toLowerCase()}?</h1>
      <div className="mt-6 flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={`text-4xl ${n <= rating ? "text-volt-dark" : "text-line"}`} onClick={() => setRating(n)}>★</button>
        ))}
      </div>
      <p className="mt-1 h-5 text-sm text-slate">{rating ? labels[rating - 1] : ""}</p>
      <textarea className="input mt-4" rows={4} placeholder="Tell us what went well or what we can improve (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn btn-primary mt-6 w-full" disabled={!rating} onClick={() => { submitReview(b.id, rating, comment.trim()); router.push(`/bookings/${b.id}`); }}>Submit review</button>
    </div>
  );
}
export default function Page() { return <WithBooking>{(b) => <Form b={b} />}</WithBooking>; }
