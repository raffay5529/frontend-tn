import { Suspense } from "react";
import VerifyEmailChange from "@/views/auth/VerifyEmailChange";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailChange />
    </Suspense>
  );
}