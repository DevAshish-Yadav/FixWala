import ServiceCard from "@/components/ServiceCard";
import { services } from "@/lib/data";

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">All services</h1>
      {(["Electrician", "AC"] as const).map((c) => (
        <section key={c} className="mt-8">
          <h2 className="text-xl font-bold">{c === "AC" ? "Air conditioner" : "Electrical"}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.filter((s) => s.category === c).map((s) => <ServiceCard key={s.id} s={s} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
