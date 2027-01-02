import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { DeviceHealthOverview } from "@/features/devices/components/DeviceHealthOverview";

export const metadata: Metadata = { title: "Devices · EleConSulit Admin" };

export default function DevicesPage() {
  return (
    <AdminOnly>
      <DeviceHealthOverview />
    </AdminOnly>
  );
}
