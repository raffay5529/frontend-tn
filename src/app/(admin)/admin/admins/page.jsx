import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import ManageAdmins from "@/views/admin/ManageAdmins";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <RoleGuard allowedRoles={["super_admin"]}>
        <ManageAdmins />
      </RoleGuard>
    </Suspense>
  );
}
