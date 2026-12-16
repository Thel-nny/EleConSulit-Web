import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { ReadingReview } from "@/features/readings/components/ReadingReview";
import { GetMockReading } from "@/features/readings/data/MockReadings";

export const metadata: Metadata = {
  title: "Review reading · EleConSulit Admin",
};

export default function ReadingReviewPage({
  params,
}: PageProps<"/readings/[id]">) {
  return (
    <AdminOnly>
      <ReadingLoader params={params} />
    </AdminOnly>
  );
}

// Reads the id inside AdminOnly, so nothing loads before the session is checked.
async function ReadingLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reading = GetMockReading(id);
  if (!reading) notFound();
  return <ReadingReview reading={reading} />;
}
