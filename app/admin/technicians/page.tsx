"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";

export default function AdminTechnicians() {
  const { technicians, allBookings, addTechnician, setTechStatus } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [err, setErr] = useState("");

  const add = () => {
    if (name.trim().length < 2) return setErr("Enter the technician's name.");
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr("Enter a valid 10-digit mobile number.");
    if (technicians.some((t) => t.phone === phone)) return setErr("A technician with this number already exists.");
    if (!skills.length) return setErr("Choose at least one skill.");
    addTechnician({ name: name.trim(), phone, area: area.trim(), skills });
    setName(""); setPhone(""); setArea(""); setSkills([]); setErr("");
  };
  const toggle = (s: string) => setSkills((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  return (
    <div>
      <h1 className="text-3xl font-bold">Technicians</h1>
      <div className="panel mt-6 overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-slate"><tr><th className="p-3">Name</th><th>Mobile</th><th>Skills</th><th>Area</th><th>Jobs done</th><th>Rating</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {technicians.map((t) => {
              const jobs = allBookings.filter((b) => b.technicianId === t.id);
              const r = jobs.filter((b) => b.review).map((b) => b.review!.rating);
              return (
                <tr key={t.id} className="border-b border-line last:border-0">
                  <td className="p-3 font-medium">{t.name}</td><td>{t.phone}</td><td>{t.skills.join(", ")}</td><td>{t.area}</td>
                  <td>{jobs.filter((b) => b.status === "Completed").length}</td>
                  <td>{r.length ? (r.reduce((a, c) => a + c, 0) / r.length).toFixed(1) : "–"}</td>
                  <td>{t.status}{t.status === "Active" ? (t.online ? " · online" : " · offline") : ""}</td>
                  <td className="space-x-3 pr-3 text-right">
                    {t.status === "Pending" && <button className="underline" onClick={() => setTechStatus(t.id, "Active")}>Approve</button>}
                    {t.status === "Active" && <button className="underline text-red-700" onClick={() => setTechStatus(t.id, "Blocked")}>Block</button>}
                    {t.status === "Blocked" && <button className="underline" onClick={() => setTechStatus(t.id, "Active")}>Unblock</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="panel mt-8 max-w-xl space-y-3">
        <h2 className="font-bold">Add technician</h2>
        <input className="input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" inputMode="numeric" placeholder="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
        <input className="input" placeholder="Service area" value={area} onChange={(e) => setArea(e.target.value)} />
        <div className="flex gap-2">{["AC", "Electrician"].map((s) => <button key={s} className={`chip ${skills.includes(s) ? "chip-on" : ""}`} onClick={() => toggle(s)}>{s}</button>)}</div>
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <button className="btn btn-primary" onClick={add}>Add technician</button>
        <p className="text-xs text-slate">New technicians start as Pending. Verify documents offline, then approve. Document upload needs the backend.</p>
      </div>
    </div>
  );
}
