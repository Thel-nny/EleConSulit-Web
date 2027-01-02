import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { ReadingQueue } from "@/features/readings/components/ReadingQueue";
import { MOCK_REVIEW_READINGS } from "@/features/readings/data/MockReadings";

export const metadata: Metadata = {
  title: "Reading review · EleConSulit Admin",
};

export default function ReadingsPage() {
  return (
    <AdminOnly>
      <ReadingQueue readings={MOCK_REVIEW_READINGS} />
    </AdminOnly>
  );
}
