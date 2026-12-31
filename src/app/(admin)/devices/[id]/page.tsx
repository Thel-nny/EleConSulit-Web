import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { DeviceDetail } from "@/features/devices/components/DeviceDetail";

export const metadata: Metadata = { title: "Device · EleConSulit Admin" };

export default function DevicePage({ params }: PageProps<"/devices/[id]">) {
  return (
    <AdminOnly>
      <DeviceLoader params={params} />
    </AdminOnly>
  );
}

// Reads the id inside AdminOnly, so nothing loads before the session is checked.
async function DeviceLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DeviceDetail id={id} />;
}
