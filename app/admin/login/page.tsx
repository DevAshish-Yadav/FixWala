"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";

export default function AdminLogin() {
  const { ready, adminIn, adminLogin } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => { if (ready && adminIn) router.replace("/admin"); }, [ready, adminIn, router]);
  const go = () => { if (!adminLogin(pw)) setErr("Email or password is not correct."); };
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="text-3xl font-bold">Admin login</h1>
      <div className="panel mt-6 space-y-3">
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <button className="btn btn-primary w-full" onClick={go}>Log in</button>
        <p className="text-xs text-slate">Demo: any email, password admin123.</p>
      </div>
    </div>
  );
}
