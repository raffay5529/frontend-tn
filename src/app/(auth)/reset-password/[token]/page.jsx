import { Suspense } from "react";
import ResetPassword from "@/views/auth/ResetPassword";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPassword />
    </Suspense>
  );
}