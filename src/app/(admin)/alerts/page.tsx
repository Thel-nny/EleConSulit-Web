import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { AlertsOverview } from "@/features/alerts/components/AlertsOverview";
import type { SearchParams } from "@/lib/Paginate";

export const metadata: Metadata = { title: "Alerts · EleConSulit Admin" };

export default function AlertsPage({ searchParams }: PageProps<"/alerts">) {
  return (
    <AdminOnly>
      <AlertsLoader searchParams={searchParams} />
    </AdminOnly>
  );
}

async function AlertsLoader({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <AlertsOverview params={await searchParams} />;
}
