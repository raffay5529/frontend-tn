import { Suspense } from "react";
import RoleGuard from "@/components/layout/RoleGuard";
import DashboardPageSkeleton from "@/components/skeletons/dashboard/DashboardPageSkeleton";
import AdminContactMessages from "@/views/admin/AdminContactMessages";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <AdminContactMessages />
    </Suspense>
  );
}
