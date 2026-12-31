import DashboardLayout from "@/components/layout/DashboardLayout";
import RoleGuard from "@/components/layout/RoleGuard";

export default function DashboardGroupLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["agent"]}>
      <DashboardLayout>{children}</DashboardLayout>
    </RoleGuard>
  );
}
