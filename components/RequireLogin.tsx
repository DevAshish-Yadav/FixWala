"use client";
import { useEffect, type ReactNode } from "react";
import { useApp } from "@/lib/store";

// Wrap every protected page with this. Shows the login modal if the visitor is not logged in.
export default function RequireLogin({ children }: { children: ReactNode }) {
  const { ready, user, openLogin } = useApp();
  useEffect(() => { if (ready && !user) openLogin(); }, [ready, user]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return <p className="mx-auto max-w-6xl px-4 py-16 text-slate">Loading…</p>;
  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Log in to see this page</h1>
        <p className="mt-2 text-slate">Your bookings, addresses and profile are available after you log in.</p>
        <button className="btn btn-primary mt-6" onClick={() => openLogin()}>Log in</button>
      </div>
    );
  return <>{children}</>;
}
