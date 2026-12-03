"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";

export default function TechnicianLogin() {
  const { ready, tech, techLogin } = useApp();
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [err, setErr] = useState("");
  useEffect(() => { if (ready && tech) router.replace("/technician"); }, [ready, tech, router]);

  const next = () => {
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr("Enter a valid 10-digit mobile number.");
    setErr(""); setStep("otp");
  };
  const verify = () => {
    if (otp !== "123456") return setErr("That code is not correct.");
    const e = techLogin(phone);
    if (e) { setErr(e); setStep("phone"); } else router.replace("/technician");
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="text-3xl font-bold">Technician login</h1>
      <div className="panel mt-6 space-y-3">
        {step === "phone" ? (
          <input className="input" inputMode="numeric" placeholder="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} onKeyDown={(e) => e.key === "Enter" && next()} />
        ) : (
          <input className="input text-center text-2xl tracking-[0.5em]" inputMode="numeric" maxLength={6} placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} onKeyDown={(e) => e.key === "Enter" && verify()} />
        )}
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <button className="btn btn-primary w-full" onClick={step === "phone" ? next : verify}>{step === "phone" ? "Send OTP" : "Log in"}</button>
        <p className="text-xs text-slate">Demo: use 9000000001, 9000000002 or 9000000003 with OTP 123456.</p>
      </div>
    </div>
  );
}
