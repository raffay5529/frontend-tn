import { Suspense } from "react";
import Home from "@/views/public/Home";
import HomePageSkeleton from "@/components/skeletons/public/HomePageSkeleton";
import propertyService from "@/services/propertyService";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomeData />
    </Suspense>
  );
}

async function HomeData() {
  let signatureProperties = [];
  let propertiesTotal = null;
  let propertiesError = "";

  try {
    const response = await propertyService.getAll({
      page: 1,
      limit: 3,
      sortBy: "newest",
    });
    if (!response?.success) {
      throw new Error(response?.message || "Unable to load properties.");
    }

    propertiesTotal = Number.isFinite(Number(response.total))
      ? Number(response.total)
      : null;
    signatureProperties = (
      Array.isArray(response.properties) ? response.properties : []
    ).map((property) => ({
      ...property,
      location:
        [
          property.location?.area,
          property.location?.sectorBlock,
          property.location?.city,
        ]
          .filter(Boolean)
          .join(", ") || "Location unavailable",
      purpose: property.listingType === "rent" ? "For Rent" : "For Sale",
      area: property.area?.value,
      areaUnit: property.area?.unit || "",
    }));
  } catch (error) {
    propertiesTotal = null;
    propertiesError =
      error?.data?.message || error?.message || "Unable to load properties.";
  }

  return (
    <Home
      signatureProperties={signatureProperties}
      propertiesTotal={propertiesTotal}
      propertiesError={propertiesError}
    />
  );
}
