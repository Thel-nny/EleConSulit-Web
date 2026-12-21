import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { GetReading } from "@/features/readings/api/AdminReadings";
import { ReadingReview } from "@/features/readings/components/ReadingReview";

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
  return <ReadingReview reading={await GetReading(id)} />;
}
