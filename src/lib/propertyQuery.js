export const PROPERTIES_PAGE_SIZE = 4;

export const AREA_UNITS = {
  sqft: "Sq. Ft.",
  sqm: "Sq. M.",
  marla: "Marla",
  kanal: "Kanal",
};

export const CATEGORY_TABS = [
  { key: "all", label: "All Properties", propertyType: "", purpose: "" },
  { key: "villa", label: "Villas", propertyType: "villa", purpose: "" },
  {
    key: "apartment",
    label: "Penthouses & Flats",
    propertyType: "apartment",
    purpose: "",
  },
  {
    key: "commercial",
    label: "Commercial",
    propertyType: "commercial",
    purpose: "",
  },
  { key: "plot", label: "Plots", propertyType: "plot", purpose: "" },
  { key: "rent", label: "For Rent", propertyType: "", purpose: "rent" },
];

export const BUDGET_PRESETS = [
  { value: "0-25000000", min: "0", max: "25000000" },
  { value: "25000000-50000000", min: "25000000", max: "50000000" },
  { value: "50000000-100000000", min: "50000000", max: "100000000" },
  { value: "100000000-", min: "100000000", max: "" },
];

export const normalizePurpose = (value) => {
  const purpose = value.toLowerCase().trim();
  if (["sale", "for sale", "buy"].includes(purpose)) return "sale";
  if (["rent", "for rent", "lease"].includes(purpose)) return "rent";
  return "";
};

export const readPage = (params) => {
  const parsed = Number(params.get("page"));
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
};

export const readFilters = (params) => {
  const propertyType = (
    params.get("propertyType") ||
    params.get("type") ||
    ""
  )
    .toLowerCase()
    .trim();

  const rawSort = (params.get("sortBy") || "newest").trim();
  const sortBy = ["newest", "price_asc", "price_desc"].includes(rawSort)
    ? rawSort
    : "newest";

  return {
    location: params.get("location") || "",
    propertyType:
      propertyType === "commercial space" ? "commercial" : propertyType,
    purpose: normalizePurpose(
      params.get("listingType") || params.get("purpose") || ""
    ),
    bedrooms: params.get("bedrooms") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    sortBy,
  };
};

export const getMatchedBudget = (minPrice, maxPrice) => {
  const min = String(minPrice ?? "").trim();
  const max = String(maxPrice ?? "").trim();
  const match = BUDGET_PRESETS.find((preset) => {
    const minMatches =
      preset.value === "0-25000000"
        ? min === "" || min === "0"
        : min === preset.min;
    return minMatches && max === preset.max;
  });
  return match?.value || "";
};

export const getActiveCategoryKey = (filters) => {
  if (!filters.propertyType && !filters.purpose) return "all";
  if (!filters.propertyType && filters.purpose === "rent") return "rent";
  if (filters.propertyType === "villa") return "villa";
  if (filters.propertyType === "apartment") return "apartment";
  if (filters.propertyType === "commercial") return "commercial";
  if (filters.propertyType === "plot") return "plot";
  return "";
};

export const getPriceRangeError = (minPrice, maxPrice) => {
  const hasMin = String(minPrice ?? "").trim() !== "";
  const hasMax = String(maxPrice ?? "").trim() !== "";
  if (!hasMin && !hasMax) return "";

  const min = hasMin ? Number(minPrice) : 0;
  const max = hasMax ? Number(maxPrice) : Infinity;

  if (!Number.isFinite(min) || min < 0) {
    return "Minimum price must be 0 or greater.";
  }
  if (hasMax && (!Number.isFinite(max) || max < 0)) {
    return "Maximum price must be 0 or greater.";
  }
  if (min > max) {
    return "Min price cannot exceed max price.";
  }
  return "";
};

export const mapProperty = (property) => ({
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
  areaUnit: AREA_UNITS[property.area?.unit] || property.area?.unit || "",
  images: (property.images || [])
    .map((image) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean),
});
