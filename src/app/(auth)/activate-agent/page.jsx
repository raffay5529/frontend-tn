import { Suspense } from "react";
import ActivateAgent from "@/views/auth/ActivateAgent";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ActivateAgent />
    </Suspense>
  );
}