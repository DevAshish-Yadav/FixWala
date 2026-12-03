import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, inr } from "@/lib/data";

export default async function ServiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getService(id);
  if (!s) notFound();

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[1fr_300px]">
      <div>
        <Link href="/services" className="text-sm text-slate underline">← All services</Link>
        <h1 className="mt-3 text-3xl font-bold">{s.name}</h1>
        <p className="mt-2 text-slate">{s.blurb}</p>

        <h2 className="mt-8 text-lg font-bold">What is included</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">{s.includes.map((i) => <li key={i}>{i}</li>)}</ul>

        <h2 className="mt-8 text-lg font-bold">Pick your problem</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {s.issues.map((i) => <Link key={i} className="chip" href={`/book/${s.id}?issue=${encodeURIComponent(i)}`}>{i}</Link>)}
        </div>

        <h2 className="mt-8 text-lg font-bold">Common questions</h2>
        <div className="mt-3 divide-y divide-line rounded-xl border border-line">
          {s.faqs.map((f) => (
            <details key={f.q} className="p-4"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-sm text-slate">{f.a}</p></details>
          ))}
        </div>
      </div>

      <aside className="panel h-fit md:sticky md:top-24">
        <p className="text-sm text-slate">Visiting charge</p>
        <p className="font-display text-3xl font-bold">{inr(s.visit)}</p>
        <p className="mt-1 text-sm text-slate">{s.duration}. Part of your final bill.</p>
        <Link href={`/book/${s.id}`} className="btn btn-primary mt-4 w-full">Book now</Link>
      </aside>
    </div>
  );
}
