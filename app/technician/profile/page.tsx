"use client";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";

export default function TechProfile() {
  const { tech, techLogout, allBookings } = useApp();
  const router = useRouter();
  if (!tech) return null;
  const reviews = allBookings.filter((b) => b.technicianId === tech.id && b.review).map((b) => b.review!.rating);
  const avg = reviews.length ? (reviews.reduce((a, c) => a + c, 0) / reviews.length).toFixed(1) : "No ratings yet";
  return (
    <div>
      <h1 className="text-3xl font-bold">Profile</h1>
      <dl className="panel mt-6 divide-y divide-line text-sm">
        {[["Name", tech.name], ["Mobile", `+91 ${tech.phone}`], ["Skills", tech.skills.join(", ")], ["Service area", tech.area], ["Customer rating", avg]].map(([k, v]) => (
          <div key={k} className="flex justify-between py-2"><dt className="text-slate">{k}</dt><dd className="font-medium">{v}</dd></div>
        ))}
      </dl>
      <button className="btn btn-ghost mt-6 w-full" onClick={() => { techLogout(); router.push("/technician/login"); }}>Log out</button>
    </div>
  );
}
