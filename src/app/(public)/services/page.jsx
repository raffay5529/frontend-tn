import { Suspense } from "react";
import Services from "@/views/public/Services";
import ServicesPageSkeleton from "@/components/skeletons/public/ServicesPageSkeleton";
import api from "@/services/api";

export const dynamic = "force-dynamic";

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesPageSkeleton />}>
      <ServicesData />
    </Suspense>
  );
}

async function ServicesData() {
  let services = [];
  let error = "";

  try {
    const response = await api.get("/content/services");
    if (!response?.success || !Array.isArray(response.services)) {
      throw new Error(response?.message || "Unable to load services.");
    }
    services = response.services;
  } catch (loadError) {
    error =
      loadError?.data?.message || loadError?.message || "Unable to load services.";
  }

  return <Services services={services} error={error} />;
}
