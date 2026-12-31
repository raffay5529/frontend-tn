"use client";

import { useState, useEffect } from "react";
import { Link } from "@/lib/router";
import PropertyDetailsView from "../../components/property/PropertyDetails";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import inquiryService from "../../services/inquiryService";
import useBuyerFavorites from "../../hooks/useBuyerFavorites";
import { useAuth } from "../../hooks/useAuth";

const EMPTY_INQUIRY = {
  name: "",
  phone: "",
  email: "",
  message: "",
  inquiryType: "private_tour",
};

export default function PropertyDetails({ property = null, propertyError = "", reviews = [], averageRating = 0, reviewsError = "", agentReviews = [], agentRating = null, agentReviewCount = 0, agentReviewsError = "" }) {
  const { user } = useAuth();
  const {
    favoriteIds,
    toggleFavorite,
    error: favoriteError,
  } = useBuyerFavorites();


  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryError, setInquiryError] = useState("");
  const [contactInput, setContactInput] = useState(() => ({
    ...EMPTY_INQUIRY,
    name: user?.role === "buyer" ? user.name || "" : "",
    phone: user?.role === "buyer" ? user.phone || "" : "",
    email: user?.role === "buyer" ? user.email || "" : "",
  }));

  useEffect(() => {
    if (user?.role !== "buyer") return;
    setContactInput((previous) => ({
      ...previous,
      name: previous.name || user.name || "",
      phone: previous.phone || user.phone || "",
      email: previous.email || user.email || "",
    }));
  }, [user]);




  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquirySubmitting(true);
    setInquiryError("");

    try {
      const response = await inquiryService.create({
        ...contactInput,
        propertyId: property._id,
        email: contactInput.email.trim() || undefined,
        inquiryType: "private_tour",
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to send your inquiry.");
      }

      setSubmitted(true);
      setContactInput({
        ...EMPTY_INQUIRY,
        name: user?.role === "buyer" ? user.name || "" : "",
        phone: user?.role === "buyer" ? user.phone || "" : "",
        email: user?.role === "buyer" ? user.email || "" : "",
      });
    } catch (submitError) {
      setInquiryError(
        submitError?.data?.message ||
          submitError?.message ||
          "Unable to send your inquiry. Please try again."
      );
    } finally {
      setInquirySubmitting(false);
    }
  };

  const handleContactChange = (event) => {
    const { name, value } = event.target;
    setContactInput((previous) => ({ ...previous, [name]: value }));
    setSubmitted(false);
    setInquiryError("");
  };

  const openInquiry = () => {
    setSubmitted(false);
    setInquiryError("");
    setInquiryOpen(true);
  };

  const inquiryForm = submitted ? (
    <div className="tn-modal-success">
      <h4>Inquiry Received</h4>
      <p>
        Thank you. Your inquiry has been sent to the property contact.
      </p>
      <Button variant="primary" onClick={() => setInquiryOpen(false)}>
        Close
      </Button>
    </div>
  ) : (
    <form className="tn-form" onSubmit={handleInquirySubmit}>
      {inquiryError && (
        <div className="tn-form-alert tn-form-alert--error" role="alert">
          {inquiryError}
        </div>
      )}
      {user?.role !== "buyer" && (
        <p className="tn-help-text">
          You can send an inquiry without signing in. Sign in as a buyer to
          also see it in My Inquiries.
        </p>
      )}
      <Input
        label="Your Name"
        name="name"
        required
        minLength={2}
        maxLength={100}
        placeholder="Full name"
        value={contactInput.name}
        disabled={inquirySubmitting}
        onChange={handleContactChange}
      />
      <Input
        label="Phone / WhatsApp"
        name="phone"
        required
        minLength={7}
        maxLength={20}
        placeholder="+92 304 8641786"
        value={contactInput.phone}
        disabled={inquirySubmitting}
        onChange={handleContactChange}
      />
      <div className="tn-field">
        <label htmlFor="tn-inq-msg" className="tn-label">
          Message
        </label>
        <textarea
          id="tn-inq-msg"
          name="message"
          rows={4}
          className="tn-textarea"
          required
          minLength={5}
          maxLength={2000}
          disabled={inquirySubmitting}
          placeholder="Request a private viewing, payment plan, or more details..."
          value={contactInput.message}
          onChange={handleContactChange}
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        fullWidth
        loading={inquirySubmitting}
      >
        Send Inquiry
      </Button>
    </form>
  );

  return (
    <div className="tn-public-page tn-property-details-page">
      <div className="tn-container tn-breadcrumb-bar">
        <Link to="/properties" className="tn-back-link">
          Back to Properties
        </Link>
      </div>

      {propertyError && (
        <div className="tn-container">
          <div className="tn-form-alert tn-form-alert--error" role="alert">
            {propertyError}
          </div>
        </div>
      )}

      {property && (
        <>
          <PropertyDetailsView
            property={property}
            isFavorite={favoriteIds.includes(String(property._id))}
            favoriteError={favoriteError}
            reviews={reviews}
            averageRating={averageRating}
            reviewsError={reviewsError}
            agentReviews={agentReviews}
            agentRating={agentRating}
            agentReviewCount={agentReviewCount}
            agentReviewsError={agentReviewsError}
            onToggleFavorite={toggleFavorite}
            inquiryOpen={inquiryOpen}
            onOpenInquiry={openInquiry}
            onCloseInquiry={() => setInquiryOpen(false)}
            inquiryForm={inquiryForm}
          />
        </>
      )}
    </div>
  );
}