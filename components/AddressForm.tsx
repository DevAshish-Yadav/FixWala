"use client";
import { useState } from "react";
import type { AddressInput } from "@/lib/store";

export function validateAddress(a: AddressInput) {
  if (a.line.trim().length < 10) return "Enter the full address: flat, building, street and area.";
  if (!/^\d{6}$/.test(a.pincode)) return "Enter a 6-digit pincode.";
  return "";
}

export default function AddressForm({
  value, onChange,
}: { value: AddressInput; onChange: (a: AddressInput) => void }) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {["Home", "Work", "Other"].map((l) => (
          <button key={l} type="button" className={`chip ${value.label === l ? "chip-on" : ""}`} onClick={() => onChange({ ...value, label: l })}>{l}</button>
        ))}
      </div>
      <textarea className="input" rows={3} placeholder="Flat / house no., building, street, area" value={value.line}
        onChange={(e) => onChange({ ...value, line: e.target.value })} />
      <input className="input" inputMode="numeric" placeholder="Pincode" value={value.pincode}
        onChange={(e) => onChange({ ...value, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
    </div>
  );
}
