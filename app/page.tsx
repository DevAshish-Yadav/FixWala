import Link from "next/link";
import ServiceCard from "@/components/ServiceCard";
import { popularProblems, services } from "@/lib/data";

const steps = [
  ["Choose a service", "Pick electrician or AC work and the problem you are facing."],
  ["Set address and slot", "Tell us where and when. No login needed yet."],
  ["Confirm with OTP", "Log in with your mobile number only when you confirm."],
  ["Track the technician", "See the status from confirmed to completed."],
];

const timeline = ["Confirmed", "Technician assigned", "On the way", "Reached"];

export default function Home() {
  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">Electrician or AC technician at your door, in the slot you pick.</h1>
            <p className="mt-4 max-w-lg text-lg text-white/80">Fixed visiting charge. You approve any extra cost before work starts.</p>
            <p className="mt-8 font-semibold">What is going wrong?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {popularProblems.map((p) => (
                <Link key={p.label} href={`/book/${p.serviceId}?issue=${encodeURIComponent(p.label)}`}
                  className="rounded-full bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-volt">{p.label}</Link>
              ))}
            </div>
            <Link href="/services" className="mt-6 inline-block text-sm underline">See all services</Link>
          </div>

          <div className="self-center rounded-xl bg-white p-5 text-ink" aria-label="Example of booking tracking">
            <p className="text-sm text-slate">Sample booking</p>
            <p className="mt-1 text-lg font-bold">AC repair, today 11 AM – 1 PM</p>
            <ul className="mt-4 space-y-3">
              {timeline.map((t, i) => (
                <li key={t} className="flex items-center gap-3 text-sm">
                  <span className={`h-3 w-3 rounded-full ${i < 3 ? "bg-volt" : "border-2 border-line"}`} />
                  <span className={i < 3 ? "font-semibold" : "text-slate"}>{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-mist p-3 text-sm">Ramesh is on the way. Call him from the booking page.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold">Services</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => <ServiceCard key={s.id} s={s} />)}
        </div>
      </section>

      <section id="how" className="bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-2xl font-bold">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="panel"><p className="font-display text-2xl font-bold text-volt-dark">{i + 1}</p><h3 className="mt-1 font-bold">{t}</h3><p className="mt-1 text-sm text-slate">{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold">What you can count on</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Fixed visiting charge", "You see the charge before booking. It is part of your final bill."],
            ["You approve extra cost", "Parts and extra work are quoted on site. Nothing starts without your approval."],
            ["30-day service warranty", "Repairs are covered, and the warranty is printed on your invoice."],
          ].map(([t, d]) => (<div key={t} className="panel"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-slate">{d}</p></div>))}
        </div>
      </section>
    </>
  );
}
