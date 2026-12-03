import Link from "next/link";
import StatusBadge from "./StatusBadge";
import { fmtDate } from "@/lib/data";
import type { Booking } from "@/lib/store";

export default function BookingCard({ b }: { b: Booking }) {
  return (
    <Link href={`/bookings/${b.id}`} className="panel block hover:border-ink">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{b.serviceName}</h3>
          <p className="text-sm text-slate">{b.issue || "General visit"}</p>
        </div>
        <StatusBadge status={b.status} />
      </div>
      <p className="mt-3 text-sm">{fmtDate(b.date)}, {b.slot}</p>
      <p className="text-xs text-slate">Booking ID {b.id}</p>
    </Link>
  );
}
