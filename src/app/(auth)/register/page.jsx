import { Suspense } from "react";
import Register from "@/views/auth/Register";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Register />
    </Suspense>
  );
}