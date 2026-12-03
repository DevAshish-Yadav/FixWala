import Link from "next/link";
import { inr, type Service } from "@/lib/data";

export default function ServiceCard({ s }: { s: Service }) {
  return (
    <Link href={`/services/${s.id}`} className="panel block transition-colors hover:border-ink">
      <p className="text-sm text-slate">{s.category === "AC" ? "Air conditioner" : "Electrical"}</p>
      <h3 className="mt-1 text-lg font-bold">{s.name}</h3>
      <p className="mt-2 text-sm text-slate">{s.blurb}</p>
      <p className="mt-4 text-sm"><span className="font-semibold">{inr(s.visit)}</span> visiting charge · {s.duration}</p>
    </Link>
  );
}
