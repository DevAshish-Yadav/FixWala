import { Suspense } from "react";
import BookFlow from "@/components/BookFlow";

export default async function BookPage({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-16 text-slate">Loading…</p>}>
      <BookFlow serviceId={serviceId} />
    </Suspense>
  );
}
