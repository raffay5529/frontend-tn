import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import PendingProperties from "@/views/admin/PendingProperties";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <PendingProperties />
    </Suspense>
  );
}
