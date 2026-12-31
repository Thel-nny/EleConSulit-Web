import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { GetAlert } from "@/features/alerts/api/AdminAlerts";
import { AlertDetailView } from "@/features/alerts/components/AlertDetailView";

export const metadata: Metadata = { title: "Alert · EleConSulit Admin" };

export default function AlertDetailPage({ params }: PageProps<"/alerts/[id]">) {
  return (
    <AdminOnly>
      <AlertLoader params={params} />
    </AdminOnly>
  );
}

// Reads the id inside AdminOnly, so nothing loads before the session is checked.
async function AlertLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AlertDetailView alert={await GetAlert(id)} />;
}
