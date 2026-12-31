import DashboardLayout from "@/components/layout/DashboardLayout";
import RoleGuard from "@/components/layout/RoleGuard";

export default function DashboardGroupLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["buyer"]}>
      <DashboardLayout>{children}</DashboardLayout>
    </RoleGuard>
  );
}
