import { redirect } from "next/navigation";

export default function Page() {
  redirect("/agent/payment-management?section=agreements");
}
