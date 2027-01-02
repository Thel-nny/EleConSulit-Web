import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { MaintenanceOverview } from "@/features/maintenance/components/MaintenanceOverview";
import type { SearchParams } from "@/lib/Paginate";

export const metadata: Metadata = { title: "Maintenance · EleConSulit Admin" };

export default function MaintenancePage({
  searchParams,
}: PageProps<"/maintenance">) {
  return (
    <AdminOnly>
      <MaintenanceLoader searchParams={searchParams} />
    </AdminOnly>
  );
}

async function MaintenanceLoader({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <MaintenanceOverview params={await searchParams} />;
}
