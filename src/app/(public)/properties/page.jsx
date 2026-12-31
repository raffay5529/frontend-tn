import { Suspense } from "react";
import Properties from "@/views/public/Properties";
import PropertiesPageSkeleton from "@/components/skeletons/public/PropertiesPageSkeleton";
import propertyService from "@/services/propertyService";
import {
  PROPERTIES_PAGE_SIZE,
  readFilters,
  readPage,
  getPriceRangeError,
  mapProperty,
} from "@/lib/propertyQuery";

export const dynamic = "force-dynamic";

export default function PropertiesPage({ searchParams }) {
  return (
    <Suspense fallback={<PropertiesPageSkeleton />}>
      <PropertiesData searchParams={searchParams} />
    </Suspense>
  );
}

async function PropertiesData({ searchParams }) {
  const resolved = await searchParams;
  const params = new URLSearchParams();
  Object.entries(resolved || {}).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)));
    } else if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  });

  const filters = readFilters(params);
  const page = readPage(params);
  const priceRangeError = getPriceRangeError(filters.minPrice, filters.maxPrice);

  let properties = [];
  let total = 0;
  let totalPages = 0;
  let error = "";

  if (!priceRangeError) {
    try {
      const response = await propertyService.getAll({
        location: filters.location.trim() || undefined,
        propertyType: filters.propertyType || undefined,
        listingType: filters.purpose || undefined,
        bedrooms: filters.bedrooms || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        sortBy: filters.sortBy || "newest",
        page,
        limit: PROPERTIES_PAGE_SIZE,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to load properties.");
      }

      properties = (Array.isArray(response.properties) ? response.properties : []).map(
        mapProperty
      );
      total = response.total || 0;
      totalPages = response.totalPages || 0;
    } catch (loadError) {
      error =
        loadError?.data?.message ||
        loadError?.message ||
        "Unable to load properties.";
    }
  }

  return (
    <Properties
      properties={properties}
      total={total}
      totalPages={totalPages}
      error={error}
    />
  );
}
