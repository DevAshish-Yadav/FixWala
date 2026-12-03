"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { BRAND } from "@/lib/data";

export default function Header() {
  const { ready, user, openLogin, logout, unread } = useApp();
  const router = useRouter();
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/technician")) return null;
  const links: [string, string][] = user
    ? [["/services", "Services"], ["/bookings", "My bookings"], ["/offers", "Offers"]]
    : [["/services", "Services"], ["/offers", "Offers"], ["/#how", "How it works"]];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="#FFC83D" stroke="#12233D" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          {BRAND}
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          {links.map(([href, label]) => <Link key={href} href={href} className="hover:underline">{label}</Link>)}
        </nav>
        <div className="min-w-[88px] text-right">
          {ready && (user ? (
            <details className="relative inline-block text-left">
              <summary className="btn btn-ghost cursor-pointer list-none px-4 py-2 text-sm">{user.name.split(" ")[0]}{unread > 0 && <span className="ml-2 rounded-full bg-volt px-2 text-xs font-bold">{unread}</span>}</summary>
              <div
                className="absolute right-0 mt-2 w-48 rounded-lg border border-line bg-white p-1 text-sm shadow-lg"
                onClick={(e) => (e.currentTarget.closest("details") as HTMLDetailsElement)?.removeAttribute("open")}
              >
                {[["/dashboard", "Dashboard"], ["/payments", "Payments"], ["/notifications", "Notifications"], ["/support", "Help and complaints"], ["/addresses", "Saved addresses"], ["/profile", "Profile"]].map(([h, l]) => (
                  <Link key={h} href={h} className="flex items-center justify-between rounded px-3 py-2 hover:bg-mist">
                    <span>{l}</span>
                    {h === "/notifications" && unread > 0 && (
                      <span className="rounded-full bg-volt px-2 text-xs font-bold">{unread}</span>
                    )}
                  </Link>
                ))}
                <button className="block w-full rounded px-3 py-2 text-left hover:bg-mist" onClick={() => { logout(); router.push("/"); }}>
                  Log out
                </button>
              </div>
            </details>
          ) : (
            <button className="btn btn-dark px-4 py-2 text-sm" onClick={() => openLogin()}>Log in</button>
          ))}
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto border-t border-line px-4 py-2 text-sm font-medium md:hidden">
        {links.map(([href, label]) => <Link key={href} href={href} className="whitespace-nowrap">{label}</Link>)}
      </nav>
    </header>
  );
}
