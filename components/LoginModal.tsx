"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";

const DEMO_OTP = "123456"; // replace with a real OTP API (MSG91, Twilio, etc.)

export default function LoginModal() {
  const { loginOpen, closeLogin, knownName, login } = useApp();
  const [step, setStep] = useState<"phone" | "otp" | "name">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (loginOpen) { setStep("phone"); setPhone(""); setOtp(""); setName(""); setErr(""); }
  }, [loginOpen]);

  useEffect(() => {
    if (!loginOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeLogin();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loginOpen, closeLogin]);

  if (!loginOpen) return null;

  const sendOtp = () => {
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr("Enter a valid 10-digit mobile number.");
    setErr(""); setStep("otp");
  };
  const verify = () => {
    if (otp !== DEMO_OTP) return setErr("That code is not correct. Check the OTP and try again.");
    setErr("");
    const known = knownName(phone);
    if (known) login(phone, known); else setStep("name");
  };
  const finish = () => {
    if (name.trim().length < 2) return setErr("Enter your name.");
    login(phone, name.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-4 sm:items-center" onClick={closeLogin}>
      <div role="dialog" aria-modal="true" aria-label="Log in" className="w-full max-w-sm rounded-xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between">
          <h2 className="text-xl font-bold">
            {step === "phone" && "Log in to continue"}
            {step === "otp" && "Enter the OTP"}
            {step === "name" && "What should we call you?"}
          </h2>
          <button aria-label="Close" className="text-2xl leading-none text-slate" onClick={closeLogin}>×</button>
        </div>

        {step === "phone" && (
          <>
            <p className="mb-3 text-sm text-slate">Your booking is saved. We will send an OTP to your mobile number.</p>
            <div className="flex gap-2">
              <span className="input w-16 text-center text-slate">+91</span>
              <input className="input" inputMode="numeric" autoFocus placeholder="Mobile number" value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                onKeyDown={(e) => e.key === "Enter" && sendOtp()} />
            </div>
          </>
        )}
        {step === "otp" && (
          <>
            <p className="mb-3 text-sm text-slate">Sent to +91 {phone}. <button className="underline" onClick={() => { setStep("phone"); setOtp(""); }}>Change number</button></p>
            <input className="input text-center text-2xl tracking-[0.5em]" inputMode="numeric" autoFocus maxLength={6} value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && verify()} />
            <p className="mt-2 text-xs text-slate">Demo mode: use {DEMO_OTP}.</p>
          </>
        )}
        {step === "name" && (
          <input className="input" autoFocus placeholder="Full name" value={name}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && finish()} />
        )}

        {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
        <button className="btn btn-primary mt-4 w-full" onClick={step === "phone" ? sendOtp : step === "otp" ? verify : finish}>
          {step === "phone" ? "Send OTP" : step === "otp" ? "Verify and continue" : "Save and continue"}
        </button>
      </div>
    </div>
  );
}
