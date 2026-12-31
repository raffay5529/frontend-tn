import DashboardLayout from "@/components/layout/DashboardLayout";
import RoleGuard from "@/components/layout/RoleGuard";

export default function DashboardGroupLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["admin", "super_admin"]}>
      <DashboardLayout>{children}</DashboardLayout>
    </RoleGuard>
  );
}
