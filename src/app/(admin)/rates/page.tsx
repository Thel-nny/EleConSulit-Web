import type { Metadata } from "next";
import { AdminOnly } from "@/components/layout/AdminOnly";
import { RateOverview } from "@/features/rates/components/RateOverview";
import type { SearchParams } from "@/lib/Paginate";

export const metadata: Metadata = { title: "Rate table · EleConSulit Admin" };

export default function RatesPage({ searchParams }: PageProps<"/rates">) {
  return (
    <AdminOnly>
      <RatesLoader searchParams={searchParams} />
    </AdminOnly>
  );
}

async function RatesLoader({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <RateOverview params={await searchParams} />;
}
