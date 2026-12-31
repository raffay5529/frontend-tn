import { Suspense } from "react";
import PropertyDetails from "@/views/public/PropertyDetails";
import PropertyDetailsPageSkeleton from "@/components/skeletons/public/PropertyDetailsPageSkeleton";
import propertyService from "@/services/propertyService";
import reviewService from "@/services/reviewService";
import agentService from "@/services/agentService";
import { mapPropertyDetails } from "@/lib/propertyDetailsMapper";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default function PropertyDetailsPage({ params }) {
  return (
    <Suspense fallback={<PropertyDetailsPageSkeleton />}>
      <PropertyDetailsData params={params} />
    </Suspense>
  );
}

async function PropertyDetailsData({ params }) {
  const { id } = await params;

  let property = null;
  let propertyError = "";
  let reviews = [];
  let averageRating = 0;
  let reviewsError = "";
  let agentReviews = [];
  let agentRating = null;
  let agentReviewCount = 0;
  let agentReviewsError = "";

  try {
    const response = await propertyService.getById(id);
    if (!response?.success || !response.property) {
      throw new Error(response?.message || "Property not found.");
    }
    property = mapPropertyDetails(response.property);
  } catch (error) {
    propertyError = error?.message || "Unable to load property.";
  }

  if (property) {
    try {
      const response = await reviewService.getByProperty(id);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to load property reviews.");
      }
      reviews = Array.isArray(response.reviews) ? response.reviews : [];
      averageRating = Number(response.averageRating) || 0;
    } catch (error) {
      reviewsError =
        error?.data?.message ||
        error?.message ||
        "Unable to load property reviews.";
    }

    const agentId = property.agent?.assigned ? property.agent.id : "";
    if (agentId) {
      try {
        const response = await agentService.getReviews(agentId);
        if (!response?.success) {
          throw new Error(response?.message || "Unable to load agent reviews.");
        }
        agentReviews = Array.isArray(response.reviews) ? response.reviews : [];
        agentRating = response.rating ?? null;
        agentReviewCount = Number(response.reviewCount) || 0;
      } catch (error) {
        agentReviewsError =
          error?.data?.message ||
          error?.message ||
          "Unable to load agent reviews.";
      }
    }
  }

  if (propertyError && /not found/i.test(propertyError)) {
    notFound();
  }

  return (
    <PropertyDetails
      property={property}
      propertyError={propertyError}
      reviews={reviews}
      averageRating={averageRating}
      reviewsError={reviewsError}
      agentReviews={agentReviews}
      agentRating={agentRating}
      agentReviewCount={agentReviewCount}
      agentReviewsError={agentReviewsError}
    />
  );
}
