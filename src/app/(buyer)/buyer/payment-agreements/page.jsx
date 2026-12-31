import { redirect } from "next/navigation";

export default function Page() {
  redirect("/buyer/payment-management?section=agreements");
}
