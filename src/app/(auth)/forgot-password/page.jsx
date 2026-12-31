import { Suspense } from "react";
import ForgotPassword from "@/views/auth/ForgotPassword";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ForgotPassword />
    </Suspense>
  );
}