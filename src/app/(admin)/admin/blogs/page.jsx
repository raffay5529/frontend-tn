import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import ManageBlogs from "@/views/admin/ManageBlogs";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <RoleGuard allowedRoles={["super_admin"]}>
        <ManageBlogs />
      </RoleGuard>
    </Suspense>
  );
}
