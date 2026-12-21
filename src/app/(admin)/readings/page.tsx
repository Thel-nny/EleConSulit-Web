import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { GetFlaggedReadings } from "@/features/readings/api/AdminReadings";
import { ReadingQueue } from "@/features/readings/components/ReadingQueue";

export const metadata: Metadata = {
  title: "Reading review · EleConSulit Admin",
};

export default function ReadingsPage() {
  return (
    <AdminOnly>
      <ReadingsLoader />
    </AdminOnly>
  );
}

async function ReadingsLoader() {
  return <ReadingQueue readings={await GetFlaggedReadings()} />;
}
