import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import HistoricalDeals from "@/views/admin/HistoricalDeals";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <HistoricalDeals />
    </Suspense>
  );
}
