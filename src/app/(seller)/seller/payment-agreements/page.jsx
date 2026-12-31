import { redirect } from "next/navigation";

export default function Page() {
  redirect("/seller/payment-management?section=agreements");
}
