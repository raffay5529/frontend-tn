import { Suspense } from "react";
import Login from "@/views/auth/Login";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}