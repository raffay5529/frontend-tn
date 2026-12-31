import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import MyAgents from "@/views/seller/MyAgents";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <RoleGuard allowedRoles={["seller"]}>
        <MyAgents />
      </RoleGuard>
    </Suspense>
  );
}
