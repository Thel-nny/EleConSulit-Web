import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { GetFlaggedReadings } from "@/features/readings/api/AdminReadings";
import { ReadingQueue } from "@/features/readings/components/ReadingQueue";
import type { SearchParams } from "@/lib/Paginate";

export const metadata: Metadata = {
  title: "Reading review · EleConSulit Admin",
};

export default function ReadingsPage({ searchParams }: PageProps<"/readings">) {
  return (
    <AdminOnly>
      <ReadingsLoader searchParams={searchParams} />
    </AdminOnly>
  );
}

async function ReadingsLoader({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [readings, params] = await Promise.all([
    GetFlaggedReadings(),
    searchParams,
  ]);
  return <ReadingQueue readings={readings} params={params} />;
}
