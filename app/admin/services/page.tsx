import { inr, services } from "@/lib/data";

export default function AdminServices() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Services and pricing</h1>
      <p className="mt-1 text-sm text-slate">Read-only for now. Services, prices, issues and coupons live in lib/data.ts. Move them to your database, then add edit forms here.</p>
      <div className="panel mt-6 overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-slate"><tr><th className="p-3">Service</th><th>Category</th><th>Visiting charge</th><th>Duration</th><th>Problems listed</th></tr></thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id} className="border-b border-line last:border-0"><td className="p-3 font-medium">{s.name}</td><td>{s.category}</td><td>{inr(s.visit)}</td><td>{s.duration}</td><td>{s.issues.length}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
