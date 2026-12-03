export const BRAND = "Fixwala";

export const STATUSES = [
  "Requested", "Confirmed", "Technician Assigned", "On the Way", "Reached", "In Progress", "Completed",
] as const;
export type FlowStatus = (typeof STATUSES)[number];
export type Status = FlowStatus | "Cancelled";

export const SLOTS = ["9 AM – 11 AM", "11 AM – 1 PM", "1 PM – 3 PM", "3 PM – 5 PM", "5 PM – 7 PM"];

export type Service = {
  id: string;
  name: string;
  category: "Electrician" | "AC";
  blurb: string;
  visit: number; // visiting charge in INR
  duration: string;
  includes: string[];
  issues: string[];
  faqs: { q: string; a: string }[];
};

const commonFaqs = [
  { q: "What is the visiting charge?", a: "A fixed fee for the technician to visit and diagnose. It is part of your final bill. Approved extra work or parts are added to it." },
  { q: "Will I know the price before work starts?", a: "Yes. The technician quotes the work and parts on site, and work starts only after you approve." },
  { q: "Is there a warranty?", a: "Repairs carry a 30-day service warranty, shown on your invoice." },
];

export const services: Service[] = [
  {
    id: "electrician-repair", name: "Electrician visit", category: "Electrician",
    blurb: "Switches, sockets, wiring, MCB and other electrical repairs.", visit: 199, duration: "45–90 min",
    includes: ["Fault diagnosis", "Minor repair on the spot", "Safety check of the affected circuit"],
    issues: ["Switch or socket not working", "Power keeps tripping (MCB)", "Sparking or burning smell", "Wiring repair", "Something else"],
    faqs: commonFaqs,
  },
  {
    id: "fan-light-fitting", name: "Fan and light fitting", category: "Electrician",
    blurb: "Install or repair ceiling fans, tube lights and fixtures.", visit: 149, duration: "30–60 min",
    includes: ["Fitting or replacement", "Regulator check", "Cleanup after work"],
    issues: ["Fan not working", "Fan making noise", "Install new fan", "Install light or fixture", "Something else"],
    faqs: commonFaqs,
  },
  {
    id: "ac-repair", name: "AC repair", category: "AC",
    blurb: "Split and window AC fault diagnosis and repair.", visit: 299, duration: "60–90 min",
    includes: ["Full AC check", "Gas pressure and cooling test", "Minor repair on the spot"],
    issues: ["AC not cooling", "Water leaking from indoor unit", "AC making noise", "AC not turning on", "Remote or display problem", "Something else"],
    faqs: commonFaqs,
  },
  {
    id: "ac-installation", name: "AC installation", category: "AC",
    blurb: "Install a new split or window AC, or uninstall and move one.", visit: 499, duration: "2–3 hours",
    includes: ["Indoor and outdoor unit mounting", "Piping and drain connection", "Trial run"],
    issues: ["Install new split AC", "Install new window AC", "Uninstall AC", "Shift AC to another room"],
    faqs: commonFaqs,
  },
  {
    id: "ac-gas-refill", name: "AC gas refill", category: "AC",
    blurb: "Leak check and gas top-up when cooling drops.", visit: 399, duration: "60–90 min",
    includes: ["Leak check", "Gas refill to correct pressure", "Cooling test after refill"],
    issues: ["Cooling has dropped", "Gas leak suspected", "Ice on the pipe"],
    faqs: commonFaqs,
  },
  {
    id: "ac-deep-cleaning", name: "AC deep cleaning", category: "AC",
    blurb: "Jet-wash service of indoor and outdoor units.", visit: 549, duration: "60–90 min",
    includes: ["Indoor unit jet wash", "Outdoor unit cleaning", "Filter and coil cleaning"],
    issues: ["Regular service", "Bad smell from AC", "Weak airflow"],
    faqs: commonFaqs,
  },
];

export const getService = (id: string) => services.find((s) => s.id === id);

export const popularProblems = [
  { label: "AC not cooling", serviceId: "ac-repair" },
  { label: "Switch or socket not working", serviceId: "electrician-repair" },
  { label: "Power keeps tripping (MCB)", serviceId: "electrician-repair" },
  { label: "Fan not working", serviceId: "fan-light-fitting" },
  { label: "Water leaking from indoor unit", serviceId: "ac-repair" },
];

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function nextDays(n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
}

export const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

export type Coupon = {
  code: string; title: string; desc: string;
  flat?: number; percent?: number; max?: number; category?: "AC" | "Electrician";
};

// Demo coupons. Validate and limit usage (first booking, expiry, per-user) on the server later.
export const coupons: Coupon[] = [
  { code: "FIRST50", title: "₹50 off", desc: "Flat ₹50 off the visiting charge on any service.", flat: 50 },
  { code: "AC100", title: "₹100 off AC services", desc: "Flat ₹100 off the visiting charge on AC repair, installation, gas refill and cleaning.", flat: 100, category: "AC" },
  { code: "FIX10", title: "10% off, up to ₹100", desc: "10% off the visiting charge on electrician services.", percent: 10, max: 100, category: "Electrician" },
];

export function applyCoupon(code: string, s: Service):
  | { ok: true; discount: number; coupon: Coupon }
  | { ok: false; error: string } {
  const c = coupons.find((x) => x.code === code.trim().toUpperCase());
  if (!c) return { ok: false, error: "This coupon code is not valid." };
  if (c.category && c.category !== s.category)
    return { ok: false, error: `${c.code} works only on ${c.category === "AC" ? "AC" : "electrician"} services.` };
  const raw = c.flat ?? Math.min(Math.round((s.visit * (c.percent ?? 0)) / 100), c.max ?? Infinity);
  return { ok: true, discount: Math.min(raw, s.visit), coupon: c };
}

export const CANCEL_REASONS = [
  "Booked by mistake", "Found another technician", "Problem is fixed", "Need a different date", "Price is too high", "Other",
];
