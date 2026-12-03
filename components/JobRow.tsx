import Link from "next/link";
import { fmtDate } from "@/lib/data";
import type { Booking } from "@/lib/store";

export default function JobRow({ b }: { b: Booking }) {
  return (
    <Link href={`/technician/jobs/${b.id}`} className="panel block hover:border-ink">
      <div className="flex justify-between gap-3"><p className="font-bold">{b.serviceName}</p><span className="text-sm text-slate">{b.status}</span></div>
      <p className="text-sm text-slate">{b.issue}</p>
      <p className="mt-2 text-sm">{fmtDate(b.date)}, {b.slot}</p>
      <p className="text-xs text-slate">{b.address.line}</p>
    </Link>
  );
}
