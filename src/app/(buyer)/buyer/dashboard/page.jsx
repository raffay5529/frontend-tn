import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import BuyerDashboard from "@/views/buyer/BuyerDashboard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <BuyerDashboard />
    </Suspense>
  );
}
