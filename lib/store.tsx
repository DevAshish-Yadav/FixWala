"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { applyCoupon, getService, STATUSES, type FlowStatus, type Status } from "./data";

export type User = { phone: string; name: string };
export type AddressInput = { label: string; line: string; pincode: string };
export type Address = AddressInput & { id: string; phone: string };
export type Draft = {
  serviceId: string; issue: string; notes: string;
  address: AddressInput | null; date: string; slot: string; coupon?: string;
};
export type Extra = { id: string; item: string; price: number; status: "Pending" | "Approved" | "Rejected" };
export type Payment = { method: "Online" | "Cash"; amount: number; paidAt: string; txnId?: string };
export type Review = { rating: number; comment: string; at: string };
export type Booking = {
  id: string; phone: string; serviceId: string; serviceName: string;
  issue: string; notes: string; address: AddressInput; date: string; slot: string;
  visit: number; status: Status; technician?: { name: string; phone: string }; createdAt: string;
  coupon?: { code: string; discount: number };
  extras?: Extra[]; payment?: Payment; review?: Review;
  cancelReason?: string; rescheduleCount?: number;
  technicianId?: string; techPending?: boolean; // admin assigned, waiting for the technician to accept
};
export type Technician = {
  id: string; name: string; phone: string; skills: string[]; area: string;
  status: "Active" | "Pending" | "Blocked"; online: boolean;
};
export type Complaint = {
  id: string; phone: string; bookingId?: string; subject: string; message: string;
  status: "Open" | "In review" | "Resolved" | "Refunded"; reply?: string; refund?: number; createdAt: string;
};
export type Note = { id: string; phone: string; text: string; bookingId?: string; at: string; read: boolean };
export type Payout = { id: string; techId: string; amount: number; paidAt: string };

export const TECH_SHARE = 0.8; // technician's share of a paid booking (demo)
export const DEMO_ADMIN_PASSWORD = "admin123"; // demo only. Use real admin auth on the server.

export const billOf = (b: Booking) => {
  const extras = (b.extras ?? []).filter((e) => e.status === "Approved").reduce((t, e) => t + e.price, 0);
  const discount = b.coupon?.discount ?? 0;
  return { visit: b.visit, extras, discount, total: Math.max(0, b.visit + extras - discount) };
};
export const earningOf = (b: Booking) => (b.payment && b.technicianId ? Math.round(b.payment.amount * TECH_SHARE) : 0);

const seedTechs: Technician[] = [
  { id: "t1", name: "Ramesh Patil", phone: "9000000001", skills: ["AC", "Electrician"], area: "Andheri", status: "Active", online: true },
  { id: "t2", name: "Suresh Kale", phone: "9000000002", skills: ["Electrician"], area: "Bandra", status: "Active", online: true },
  { id: "t3", name: "Imran Shaikh", phone: "9000000003", skills: ["AC"], area: "Powai", status: "Active", online: false },
];

type Ctx = {
  ready: boolean;
  user: User | null;
  loginOpen: boolean;
  openLogin: (cb?: (u: User) => void) => void;
  closeLogin: () => void;
  knownName: (phone: string) => string | undefined;
  login: (phone: string, name: string) => void;
  logout: () => void;
  updateName: (name: string) => void;
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  addresses: Address[];
  saveAddress: (a: AddressInput, id?: string) => void;
  deleteAddress: (id: string) => void;
  bookings: Booking[];
  createBooking: (u: User, d: Draft) => string;
  advanceStatus: (id: string) => void;
  cancelBooking: (id: string, reason: string) => void;
  rescheduleBooking: (id: string, date: string, slot: string) => void;
  respondExtra: (id: string, extraId: string, approve: boolean) => void;
  addDemoExtra: (id: string) => void;
  payBooking: (id: string, method: "Online" | "Cash") => string | undefined;
  submitReview: (id: string, rating: number, comment: string) => void;
  // customer: notifications and complaints
  notes: Note[]; unread: number; markNotesRead: () => void;
  complaints: Complaint[]; raiseComplaint: (c: { bookingId?: string; subject: string; message: string }) => void;
  // technician app
  technicians: Technician[]; tech: Technician | null;
  techLogin: (phone: string) => string; techLogout: () => void;
  setOnline: (id: string, on: boolean) => void;
  acceptJob: (id: string) => void; rejectJob: (id: string) => void;
  addExtra: (id: string, item: string, price: number) => void;
  // admin
  adminIn: boolean; adminLogin: (pw: string) => boolean; adminLogout: () => void;
  allBookings: Booking[]; users: Record<string, string>; allComplaints: Complaint[];
  addTechnician: (t: Omit<Technician, "id" | "status" | "online">) => void;
  setTechStatus: (id: string, status: Technician["status"]) => void;
  assignTechnician: (bookingId: string, techId: string) => void;
  updateComplaint: (id: string, patch: Partial<Pick<Complaint, "status" | "reply" | "refund">>) => void;
  payouts: Payout[]; markPayout: (techId: string, amount: number) => void;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
};

// Demo persistence in localStorage. Replace with real API calls + server sessions later.
function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value, ready]);
  return [value, setValue, ready] as const;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser, r1] = usePersisted<User | null>("fw_user", null);
  const [users, setUsers, r2] = usePersisted<Record<string, string>>("fw_users", {});
  const [draft, setDraft, r3] = usePersisted<Draft | null>("fw_draft", null);
  const [allAddresses, setAddresses, r4] = usePersisted<Address[]>("fw_addresses", []);
  const [allBookings, setBookings, r5] = usePersisted<Booking[]>("fw_bookings", []);
  const [technicians, setTechnicians, r6] = usePersisted<Technician[]>("fw_techs", seedTechs);
  const [allComplaints, setComplaints, r7] = usePersisted<Complaint[]>("fw_complaints", []);
  const [allNotes, setNotes, r8] = usePersisted<Note[]>("fw_notes", []);
  const [payouts, setPayouts, r9] = usePersisted<Payout[]>("fw_payouts", []);
  const [techId, setTechId, r10] = usePersisted<string | null>("fw_techid", null);
  const [adminIn, setAdminIn, r11] = usePersisted<boolean>("fw_admin", false);
  const [loginOpen, setLoginOpen] = useState(false);
  const cbRef = useRef<((u: User) => void) | undefined>(undefined);

  const note = (phone: string, text: string, bookingId?: string) =>
    setNotes((p) => [{ id: `n${Date.now()}${Math.random().toString(36).slice(2, 6)}`, phone, text, bookingId, at: new Date().toISOString(), read: false }, ...p]);
  const patchBooking = (id: string, fn: (b: Booking) => Booking) =>
    setBookings((p) => p.map((b) => (b.id === id ? fn(b) : b)));
  const find = (id: string) => allBookings.find((b) => b.id === id);

  const openLogin = (cb?: (u: User) => void) => { cbRef.current = cb; setLoginOpen(true); };
  const closeLogin = () => { cbRef.current = undefined; setLoginOpen(false); };
  const login = (phone: string, name: string) => {
    const u = { phone, name };
    setUser(u);
    setUsers((p) => ({ ...p, [phone]: name }));
    setLoginOpen(false);
    const cb = cbRef.current;
    cbRef.current = undefined;
    cb?.(u);
  };
  const logout = () => setUser(null);
  const updateName = (name: string) => {
    if (!user) return;
    setUser({ ...user, name });
    setUsers((p) => ({ ...p, [user.phone]: name }));
  };

  const phone = user?.phone;
  const addresses = allAddresses.filter((a) => a.phone === phone);
  const bookings = allBookings.filter((b) => b.phone === phone);
  const notes = allNotes.filter((n) => n.phone === phone);
  const complaints = allComplaints.filter((c) => c.phone === phone);

  const saveAddress = (a: AddressInput, id?: string) => {
    if (!phone) return;
    setAddresses((p) => (id ? p.map((x) => (x.id === id ? { ...x, ...a } : x)) : [...p, { ...a, id: `a${Date.now()}`, phone }]));
  };
  const deleteAddress = (id: string) => setAddresses((p) => p.filter((a) => a.id !== id));

  const createBooking = (u: User, d: Draft) => {
    const svc = getService(d.serviceId)!;
    const address = d.address!;
    const id = `FW${Date.now().toString().slice(-6)}`;
    const c = d.coupon ? applyCoupon(d.coupon, svc) : null;
    setBookings((p) => [
      {
        id, phone: u.phone, serviceId: svc.id, serviceName: svc.name, issue: d.issue, notes: d.notes,
        address, date: d.date, slot: d.slot, visit: svc.visit, status: "Confirmed", createdAt: new Date().toISOString(),
        coupon: c && c.ok ? { code: c.coupon.code, discount: c.discount } : undefined,
      },
      ...p,
    ]);
    setAddresses((p) =>
      p.some((a) => a.phone === u.phone && a.line === address.line && a.pincode === address.pincode)
        ? p : [...p, { ...address, id: `a${Date.now()}`, phone: u.phone }]
    );
    note(u.phone, `Booking ${id} is confirmed. We will assign a technician soon.`, id);
    setDraft(null);
    return id;
  };

  // Moves a booking to the next status. Used by the technician app (and the customer demo controls).
  const advanceStatus = (id: string) => {
    const b = find(id);
    if (!b || b.status === "Cancelled") return;
    const i = STATUSES.indexOf(b.status as FlowStatus);
    if (i < 0 || i >= STATUSES.length - 1) return;
    const status = STATUSES[i + 1];
    patchBooking(id, (x) => ({
      ...x, status,
      technician: x.technician ?? (status === "Technician Assigned" ? { name: "Ramesh Patil", phone: "+91 9000000001" } : undefined),
    }));
    note(b.phone, status === "Completed" ? `Booking ${id} is completed. You can pay and rate the service.` : `Booking ${id}: ${status}.`, id);
  };
  const cancelBooking = (id: string, reason: string) => {
    const b = find(id);
    patchBooking(id, (x) => ({ ...x, status: "Cancelled", cancelReason: reason, techPending: false }));
    if (b) note(b.phone, `Booking ${id} was cancelled.`, id);
  };
  const rescheduleBooking = (id: string, date: string, slot: string) =>
    patchBooking(id, (b) => ({ ...b, date, slot, rescheduleCount: (b.rescheduleCount ?? 0) + 1 }));
  const respondExtra = (id: string, extraId: string, approve: boolean) =>
    patchBooking(id, (b) => ({ ...b, extras: (b.extras ?? []).map((e) => (e.id === extraId ? { ...e, status: approve ? "Approved" : "Rejected" } : e)) }));
  const addExtra = (id: string, item: string, price: number) => {
    const b = find(id);
    patchBooking(id, (x) => ({ ...x, extras: [...(x.extras ?? []), { id: `x${Date.now()}`, item, price, status: "Pending" }] }));
    if (b) note(b.phone, `The technician sent an extra quote for booking ${id}. Review and approve it.`, id);
  };
  const addDemoExtra = (id: string) => {
    const b = find(id);
    if (!b) return;
    const ac = getService(b.serviceId)?.category === "AC";
    addExtra(id, ac ? "Capacitor replacement" : "MCB replacement", ac ? 650 : 350);
  };
  const payBooking = (id: string, method: "Online" | "Cash") => {
    const b = find(id);
    if (!b) return undefined;
    const txnId = method === "Online" ? `TXN${Date.now()}` : undefined;
    patchBooking(id, (x) => ({ ...x, payment: { method, amount: billOf(x).total, paidAt: new Date().toISOString(), txnId } }));
    note(b.phone, `Payment of ₹${billOf(b).total} received for booking ${id}. Your invoice is ready.`, id);
    return txnId;
  };
  const submitReview = (id: string, rating: number, comment: string) =>
    patchBooking(id, (b) => ({ ...b, review: { rating, comment, at: new Date().toISOString() } }));

  const markNotesRead = () => setNotes((p) => p.map((n) => (n.phone === phone ? { ...n, read: true } : n)));
  const raiseComplaint = (c: { bookingId?: string; subject: string; message: string }) => {
    if (!phone) return;
    setComplaints((p) => [{ id: `C${Date.now().toString().slice(-6)}`, phone, ...c, status: "Open", createdAt: new Date().toISOString() }, ...p]);
  };

  // technician
  const tech = technicians.find((t) => t.id === techId) ?? null;
  const techLogin = (ph: string) => {
    const t = technicians.find((x) => x.phone === ph);
    if (!t) return "This number is not registered as a technician.";
    if (t.status === "Blocked") return "This account is blocked. Contact support.";
    if (t.status === "Pending") return "Your account is waiting for approval.";
    setTechId(t.id);
    return "";
  };
  const techLogout = () => setTechId(null);
  const setOnline = (id: string, on: boolean) => setTechnicians((p) => p.map((t) => (t.id === id ? { ...t, online: on } : t)));
  const acceptJob = (id: string) => {
    const b = find(id);
    const t = technicians.find((x) => x.id === b?.technicianId);
    if (!b || !t) return;
    patchBooking(id, (x) => ({ ...x, techPending: false, status: "Technician Assigned", technician: { name: t.name, phone: `+91 ${t.phone}` } }));
    note(b.phone, `${t.name} will be your technician for booking ${id}.`, id);
  };
  const rejectJob = (id: string) => patchBooking(id, (x) => ({ ...x, techPending: false, technicianId: undefined }));

  // admin
  const adminLogin = (pw: string) => { if (pw === DEMO_ADMIN_PASSWORD) { setAdminIn(true); return true; } return false; };
  const adminLogout = () => setAdminIn(false);
  const addTechnician = (t: Omit<Technician, "id" | "status" | "online">) =>
    setTechnicians((p) => [...p, { ...t, id: `t${Date.now()}`, status: "Pending", online: false }]);
  const setTechStatus = (id: string, status: Technician["status"]) => setTechnicians((p) => p.map((t) => (t.id === id ? { ...t, status } : t)));
  const assignTechnician = (bookingId: string, tid: string) =>
    patchBooking(bookingId, (b) => ({ ...b, technicianId: tid, techPending: true }));
  const updateComplaint = (id: string, patch: Partial<Pick<Complaint, "status" | "reply" | "refund">>) => {
    const c = allComplaints.find((x) => x.id === id);
    setComplaints((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    if (c && (patch.reply || patch.status)) note(c.phone, `Update on your complaint ${id}: ${patch.status ?? c.status}.`, c.bookingId);
  };
  const markPayout = (tid: string, amount: number) =>
    setPayouts((p) => [...p, { id: `p${Date.now()}`, techId: tid, amount, paidAt: new Date().toISOString() }]);

  return (
    <AppCtx.Provider
      value={{
        ready: r1 && r2 && r3 && r4 && r5 && r6 && r7 && r8 && r9 && r10 && r11,
        user, loginOpen, openLogin, closeLogin, knownName: (ph) => users[ph], login, logout, updateName,
        draft, setDraft, addresses, saveAddress, deleteAddress, bookings, createBooking, advanceStatus,
        cancelBooking, rescheduleBooking, respondExtra, addDemoExtra, payBooking, submitReview,
        notes, unread: notes.filter((n) => !n.read).length, markNotesRead, complaints, raiseComplaint,
        technicians, tech, techLogin, techLogout, setOnline, acceptJob, rejectJob, addExtra,
        adminIn, adminLogin, adminLogout, allBookings, users, allComplaints, addTechnician, setTechStatus,
        assignTechnician, updateComplaint, payouts, markPayout,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}
