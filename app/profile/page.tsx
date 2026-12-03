"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import RequireLogin from "@/components/RequireLogin";
import { useApp } from "@/lib/store";

function Inner() {
  const { user, updateName, logout } = useApp();
  const router = useRouter();
  const [name, setName] = useState(user?.name ?? "");
  const [saved, setSaved] = useState(false);
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold">Profile</h1>
      <div className="panel mt-6 space-y-4">
        <div><label className="text-sm font-medium">Name</label>
          <input className="input mt-1" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} /></div>
        <div><label className="text-sm font-medium">Mobile number</label>
          <input className="input mt-1 bg-mist" value={`+91 ${user?.phone}`} readOnly /></div>
        <button className="btn btn-primary w-full" disabled={name.trim().length < 2} onClick={() => { updateName(name.trim()); setSaved(true); }}>Save changes</button>
        {saved && <p className="text-sm text-green-700">Changes saved.</p>}
      </div>
      <button className="btn btn-ghost mt-4 w-full" onClick={() => { logout(); router.push("/"); }}>Log out</button>
    </div>
  );
}
export default function Page() { return <RequireLogin><Inner /></RequireLogin>; }
