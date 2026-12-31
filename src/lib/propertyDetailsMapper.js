const PURPOSE_LABEL = { sale: "For Sale", rent: "For Rent" };
const UNIT_LABEL = {
  sqft: "Sq. Ft.",
  sqm: "Sq. M.",
  marla: "Marla",
  kanal: "Kanal",
};

export const mapPropertyDetails = (p = {}) => {
  const loc = p.location || {};
  const listing = String(p.listingType || "").toLowerCase();
  const assignedAgent = p.assignedAgent?.status === "active"
    ? p.assignedAgent
    : null;
  return {
    _id: p._id,
    title: p.title,
    location: [loc.area, loc.sectorBlock, loc.city].filter(Boolean).join(", "),
    address: loc.address || "",
    googleMapsUrl: loc.googleMapsUrl || "",
    price: p.price,
    currency: "PKR",
    propertyType: p.propertyType,
    condition: p.condition,
    purpose: PURPOSE_LABEL[listing] || p.listingType || "",
    status: p.status === "approved" ? "Available" : p.status,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    propertyFeatures: p.propertyFeatures || {},
    rentalDetails: p.rentalDetails || {},
    rentalPreferences: p.rentalPreferences || {},
    contactDetails: p.contactDetails || {},
    videoUrl: p.videoUrl || "",
    area: p.area?.value,
    areaUnit: UNIT_LABEL[p.area?.unit] || p.area?.unit || "",
    featured: Boolean(p.featured),
    description: p.description,
    features: Array.isArray(p.amenities) ? p.amenities : [],
    images: (p.images || [])
      .map((i) => (typeof i === "string" ? i : i?.url))
      .filter(Boolean),
    agent: assignedAgent
      ? {
          name: assignedAgent.name,
          id: assignedAgent._id,
          email: assignedAgent.email,
          phone: assignedAgent.phone,
          whatsapp: assignedAgent.whatsapp || assignedAgent.phone,
          profileImage: assignedAgent.profileImage,
          isVerified: Boolean(assignedAgent.isVerified),
          rating: assignedAgent.rating,
          role:
            assignedAgent.agentType === "rent" || listing === "rent"
              ? "Rental Agent"
              : "Sale Agent",
          assigned: true,
        }
      : {
          name: p.contactDetails?.name || p.seller?.name || "Property Seller",
          email: p.seller?.email || "",
          phone: p.contactDetails?.phone || p.seller?.phone || "",
          whatsapp: p.contactDetails?.phone || p.seller?.phone || "",
          isVerified: false,
          role: "Property Seller",
          assigned: false,
        },
  };
};
