import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { DashboardOverview } from "@/features/dashboard/components/DashboardOverview";

export const metadata: Metadata = { title: "Dashboard · EleConSulit Admin" };

export default function DashboardPage() {
  return (
    <AdminOnly>
      <DashboardOverview />
    </AdminOnly>
  );
}
