import { redirect } from "next/navigation";

export default function Page() {
  redirect("/admin/payment-management?section=agreements");
}
