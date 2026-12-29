import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { DeviceHealthOverview } from "@/features/devices/components/DeviceHealthOverview";
import type { SearchParams } from "@/lib/Paginate";

export const metadata: Metadata = { title: "Devices · EleConSulit Admin" };

export default function DevicesPage({ searchParams }: PageProps<"/devices">) {
  return (
    <AdminOnly>
      <DevicesLoader searchParams={searchParams} />
    </AdminOnly>
  );
}

async function DevicesLoader({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <DeviceHealthOverview params={await searchParams} />;
}
