"use client";
import { useState } from "react";
import AddressForm, { validateAddress } from "@/components/AddressForm";
import RequireLogin from "@/components/RequireLogin";
import { useApp, type AddressInput } from "@/lib/store";

const empty: AddressInput = { label: "Home", line: "", pincode: "" };

function Inner() {
  const { addresses, saveAddress, deleteAddress } = useApp();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<AddressInput>(empty);
  const [err, setErr] = useState("");

  const open = (id: string | "new", a: AddressInput = empty) => { setEditing(id); setForm(a); setErr(""); };
  const save = () => {
    const e = validateAddress(form);
    if (e) return setErr(e);
    saveAddress(form, editing === "new" ? undefined : editing!);
    setEditing(null);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Saved addresses</h1>
        {editing === null && <button className="btn btn-primary" onClick={() => open("new")}>Add address</button>}
      </div>

      {editing !== null && (
        <div className="panel mt-6">
          <h2 className="mb-3 font-bold">{editing === "new" ? "Add address" : "Edit address"}</h2>
          <AddressForm value={form} onChange={setForm} />
          {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
          <div className="mt-4 flex gap-3">
            <button className="btn btn-primary" onClick={save}>Save address</button>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {addresses.length === 0 && editing === null && <div className="panel text-center">No saved addresses. Add one to book faster.</div>}
        {addresses.map((a) => (
          <div key={a.id} className="panel flex items-start justify-between gap-3">
            <div><p className="font-bold">{a.label}</p><p className="text-sm text-slate">{a.line}, {a.pincode}</p></div>
            <div className="flex gap-3 text-sm">
              <button className="underline" onClick={() => open(a.id, { label: a.label, line: a.line, pincode: a.pincode })}>Edit</button>
              <button className="underline text-red-700" onClick={() => confirm("Delete this address?") && deleteAddress(a.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
