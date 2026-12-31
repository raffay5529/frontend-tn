"use client";

import { Navigate, useLocation } from "@/lib/router";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../common/Loader";

export default function RoleGuard({
  allowedRoles = [],
  redirectTo = "/login",
  unauthorizedTo = "/unauthorized",
  loadingLabel = "Verifying access...",
  children,
}) {
  const { user, role, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader label={loadingLabel} />;
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  const currentRole = String(role || user?.role || "").toLowerCase();
  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

  if (normalizedAllowed.length > 0 && !normalizedAllowed.includes(currentRole)) {
    return <Navigate to={unauthorizedTo} state={{ from: location }} replace />;
  }

  return children;
}
