import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import AdminAddProperty from "@/views/admin/AdminAddProperty";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <RoleGuard allowedRoles={["super_admin"]}>
        <AdminAddProperty />
      </RoleGuard>
    </Suspense>
  );
}
