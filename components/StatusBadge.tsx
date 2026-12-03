const tone: Record<string, string> = {
  Requested: "bg-orange-100 text-orange-800",
  Confirmed: "bg-blue-100 text-blue-800",
  "Technician Assigned": "bg-indigo-100 text-indigo-800",
  "On the Way": "bg-purple-100 text-purple-800",
  Reached: "bg-purple-100 text-purple-800",
  "In Progress": "bg-purple-100 text-purple-800",
  Completed: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${tone[status] ?? "bg-mist"}`}>{status}</span>;
}
