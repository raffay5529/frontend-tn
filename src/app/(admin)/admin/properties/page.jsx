import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import ManageProperties from "@/views/admin/ManageProperties";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <ManageProperties />
    </Suspense>
  );
}
