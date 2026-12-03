"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { applyCoupon, fmtDate, getService, inr, nextDays, SLOTS } from "@/lib/data";
import { useApp, type AddressInput, type Draft, type User } from "@/lib/store";
import AddressForm, { validateAddress } from "./AddressForm";

const STEPS = ["Issue", "Address", "Time", "Review"];
const blank = (serviceId: string, issue = ""): Draft => ({ serviceId, issue, notes: "", address: null, date: "", slot: "" });
const emptyAddr: AddressInput = { label: "Home", line: "", pincode: "" };

export default function BookFlow({ serviceId }: { serviceId: string }) {
  const service = getService(serviceId);
  const router = useRouter();
  const params = useSearchParams();
  const { ready, user, addresses, draft, setDraft, openLogin, createBooking } = useApp();
  const [step, setStep] = useState(0);
  const [useNew, setUseNew] = useState(false);
  const [form, setForm] = useState<AddressInput>(emptyAddr);
  const [photos, setPhotos] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const days = useMemo(() => nextDays(7), []);

  // Start (or resume) the draft for this service. The draft survives the login redirect.
  useEffect(() => {
    if (!ready || !service) return;
    const q = params.get("issue") || "";
    if (!draft || draft.serviceId !== serviceId) setDraft(blank(serviceId, q));
    else if (q && !draft.issue) setDraft({ ...draft, issue: q });
  }, [ready, serviceId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!service) return <p className="mx-auto max-w-6xl px-4 py-16">Service not found. <Link className="underline" href="/services">See all services</Link></p>;
  if (!ready || !draft || draft.serviceId !== serviceId) return <p className="mx-auto max-w-6xl px-4 py-16 text-slate">Loading…</p>;

  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
  const cp = draft.coupon ? applyCoupon(draft.coupon, service) : null;
  const discount = cp && cp.ok ? cp.discount : 0;
  const applyCode = () => {
    const r = applyCoupon(code, service);
    if (r.ok) { set({ coupon: r.coupon.code }); setCouponMsg({ ok: true, text: `${r.coupon.code} applied. You save ${inr(r.discount)}.` }); }
    else { set({ coupon: undefined }); setCouponMsg({ ok: false, text: r.error }); }
  };
  const saved = user ? addresses : [];
  const showSaved = saved.length > 0 && !useNew;

  const next = () => {
    setErr("");
    if (step === 0 && !draft.issue) return setErr("Choose the problem you are facing.");
    if (step === 1) {
      if (showSaved) {
        if (!draft.address) return setErr("Choose an address or add a new one.");
      } else {
        const e = validateAddress(form);
        if (e) return setErr(e);
        set({ address: form });
      }
    }
    if (step === 2 && (!draft.date || !draft.slot)) return setErr("Choose a date and a time slot.");
    setStep(step + 1);
  };

  const confirm = () => {
    const run = (u: User) => router.push(`/booking-success/${createBooking(u, draft)}`);
    if (user) run(user); else openLogin(run); // login happens here, at the last step
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href={`/services/${service.id}`} className="text-sm text-slate underline">← {service.name}</Link>
      <ol className="mt-4 flex gap-2 text-sm font-medium">
        {STEPS.map((s, i) => (
          <li key={s} className={`flex-1 border-b-4 pb-2 ${i <= step ? "border-volt" : "border-line text-slate"}`}>{i + 1}. {s}</li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
        <section>
          {step === 0 && (
            <div className="space-y-3">
              <h1 className="text-2xl font-bold">What is the problem?</h1>
              {service.issues.map((i) => (
                <button key={i} className={`choice ${draft.issue === i ? "choice-on" : ""}`} onClick={() => set({ issue: i })}>{i}</button>
              ))}
              <textarea className="input" rows={3} placeholder="Anything the technician should know (optional)" value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
              <div>
                <label className="text-sm font-medium">Add photos (optional)</label>
                <input type="file" accept="image/*" multiple className="mt-1 block text-sm"
                  onChange={(e) => setPhotos(Array.from(e.target.files ?? []).map((f: File) => f.name))} />
                {photos.length > 0 && <p className="mt-1 text-xs text-slate">{photos.length} photo(s) selected. Uploading starts once the backend is connected.</p>}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <h1 className="text-2xl font-bold">Where should the technician come?</h1>
              {showSaved ? (
                <>
                  {saved.map((a) => {
                    const on = draft.address?.line === a.line && draft.address?.pincode === a.pincode;
                    return (
                      <button key={a.id} className={`choice ${on ? "choice-on" : ""}`} onClick={() => set({ address: { label: a.label, line: a.line, pincode: a.pincode } })}>
                        <span><span className="block font-semibold">{a.label}</span><span className="text-sm text-slate">{a.line}, {a.pincode}</span></span>
                      </button>
                    );
                  })}
                  <button className="btn btn-ghost w-full" onClick={() => setUseNew(true)}>Add a new address</button>
                </>
              ) : (
                <>
                  <AddressForm value={form} onChange={setForm} />
                  {saved.length > 0 && <button className="text-sm underline" onClick={() => setUseNew(false)}>Use a saved address</button>}
                </>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Pick a date and time</h1>
              <div className="flex flex-wrap gap-2">
                {days.map((d) => (
                  <button key={d} className={`chip ${draft.date === d ? "chip-on" : ""}`} onClick={() => set({ date: d })}>{fmtDate(d)}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {SLOTS.map((s) => (
                  <button key={s} className={`chip ${draft.slot === s ? "chip-on" : ""}`} onClick={() => set({ slot: s })}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Review your booking</h1>
              <dl className="panel divide-y divide-line text-sm">
                {[
                  ["Service", service.name], ["Problem", draft.issue], ["Notes", draft.notes || "None"],
                  ["Address", draft.address ? `${draft.address.label}: ${draft.address.line}, ${draft.address.pincode}` : ""],
                  ["When", `${fmtDate(draft.date)}, ${draft.slot}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-2"><dt className="text-slate">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                ))}
              </dl>
              <div className="panel space-y-2">
                <div className="flex gap-2">
                  <input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
                  <button className="btn btn-ghost" onClick={applyCode} disabled={!code.trim()}>Apply</button>
                </div>
                {couponMsg && <p className={`text-sm ${couponMsg.ok ? "text-green-700" : "text-red-700"}`}>{couponMsg.text}</p>}
                <Link href="/offers" className="text-sm underline">See available offers</Link>
              </div>
              <p className="text-sm text-slate">Pay after the service, by cash or online. Extra work or parts are charged only after you approve.</p>
            </div>
          )}

          {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
          <div className="mt-6 flex gap-3">
            {step > 0 && <button className="btn btn-ghost" onClick={() => { setErr(""); setStep(step - 1); }}>Back</button>}
            {step < 3
              ? <button className="btn btn-primary flex-1" onClick={next}>Continue</button>
              : <button className="btn btn-primary flex-1" onClick={confirm}>Confirm booking</button>}
          </div>
        </section>

        <aside className="panel h-fit text-sm">
          <h2 className="font-bold">{service.name}</h2>
          <p className="mt-1 text-slate">{service.duration}</p>
          <div className="mt-3 flex justify-between border-t border-line pt-3">
            <span>Visiting charge</span><span className="font-semibold">{inr(service.visit)}</span>
          </div>
          {discount > 0 && <div className="mt-2 flex justify-between text-green-700"><span>Coupon {draft.coupon}</span><span>− {inr(discount)}</span></div>}
          <p className="mt-2 text-xs text-slate">Part of your final bill. Approved extras are added to it.</p>
        </aside>
      </div>
    </div>
  );
}
