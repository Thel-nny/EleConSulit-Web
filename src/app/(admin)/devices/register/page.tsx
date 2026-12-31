import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { RegisterDeviceForm } from "@/features/devices/components/RegisterDeviceForm";

export const metadata: Metadata = {
  title: "Register device · EleConSulit Admin",
};

export default function RegisterDevicePage() {
  return (
    <AdminOnly>
      <div className="max-w-2xl space-y-6">
        <header className="space-y-2">
          <Link
            href="/devices"
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="size-4" />
            Devices
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Register device
          </h1>
        </header>
        <RegisterDeviceForm />
      </div>
    </AdminOnly>
  );
}
