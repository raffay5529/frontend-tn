"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import ProfileForm from "../../components/forms/ProfileForm";
import ChangePasswordForm from "../../components/forms/ChangePasswordForm";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Modal from "../../components/common/Modal";
import { useAuth } from "../../hooks/useAuth";
import userService from "../../services/userService";
import authService from "../../services/authService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminProfile() {
  const { user, updateProfile } = useAuth();
  const [profileValues, setProfileValues] = useState(user || {});
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailForm, setEmailForm] = useState({
    currentPassword: "",
    newEmail: "",
    confirmNewEmail: "",
  });
  const [emailErrors, setEmailErrors] = useState({});
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailNotice, setEmailNotice] = useState("");

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError("");

    try {
      const response = await userService.getProfile();
      if (!response?.success || !response.user) {
        throw new Error(response?.message || "Unable to load your profile.");
      }
      setProfileValues(response.user);
    } catch (error) {
      setProfileError(
        error?.data?.message ||
          error?.message ||
          "Unable to load your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleProfileSubmit = async (data) => {
    setProfileSaving(true);
    setProfileError("");
    setProfileSuccess("");

    try {
      const updatedUser = await updateProfile(data);
      setProfileValues(updatedUser);
      setProfileSuccess("Admin profile updated.");
      return true;
    } catch (error) {
      setProfileError(
        error?.data?.message ||
          error?.message ||
          "Unable to update your profile."
      );
      return false;
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (passwordData) => {
    setPasswordSaving(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      const response = await authService.changePassword(passwordData);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to change your password.");
      }
      setPasswordSuccess(response.message);
      return true;
    } catch (error) {
      setPasswordError(
        error?.data?.message ||
          error?.message ||
          "Unable to change your password."
      );
      return false;
    } finally {
      setPasswordSaving(false);
    }
  };

  const openEmailModal = () => {
    setEmailForm({
      currentPassword: "",
      newEmail: "",
      confirmNewEmail: "",
    });
    setEmailErrors({});
    setEmailError("");
    setEmailModalOpen(true);
  };

  const closeEmailModal = () => {
    if (emailSubmitting) return;
    setEmailModalOpen(false);
  };

  const handleEmailFormChange = (e) => {
    const { name, value } = e.target;
    setEmailForm((prev) => ({ ...prev, [name]: value }));
    if (emailErrors[name]) {
      setEmailErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateEmailForm = () => {
    const nextErrors = {};
    const newEmail = emailForm.newEmail.trim().toLowerCase();

    if (!emailForm.currentPassword) {
      nextErrors.currentPassword = "Current password is required.";
    }
    if (!EMAIL_REGEX.test(newEmail)) {
      nextErrors.newEmail = "Enter a valid email address.";
    } else if (
      newEmail === String(profileValues.email || "").toLowerCase()
    ) {
      nextErrors.newEmail = "This is already your current email address.";
    }
    if (emailForm.confirmNewEmail.trim().toLowerCase() !== newEmail) {
      nextErrors.confirmNewEmail = "Email addresses do not match.";
    }
    return nextErrors;
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateEmailForm();
    if (Object.keys(validationErrors).length > 0) {
      setEmailErrors(validationErrors);
      return;
    }

    setEmailSubmitting(true);
    setEmailError("");

    try {
      const response = await authService.requestEmailChange({
        currentPassword: emailForm.currentPassword,
        newEmail: emailForm.newEmail.trim(),
      });

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to send the verification email."
        );
      }

      setEmailModalOpen(false);
      setEmailNotice(
        `Verification link sent to ${emailForm.newEmail
          .trim()
          .toLowerCase()}. Open the link in that inbox to confirm the change.`
      );
      setEmailForm({
        currentPassword: "",
        newEmail: "",
        confirmNewEmail: "",
      });
    } catch (error) {
      setEmailError(
        error?.data?.message ||
          error?.message ||
          "Unable to send the verification email."
      );
    } finally {
      setEmailSubmitting(false);
    }
  };

  return (
    <div className="tn-admin-page">
      <DashboardHeader
        breadcrumb="Admin Control Panel"
        title="Admin Account Settings"
        subtitle="Manage administrator contact details and security credentials."
      />

      <div className="tn-admin-profile-grid">
        <div className="tn-admin-panel">
          <h2>Profile Details</h2>
          {emailNotice && (
            <div
              className="tn-form-alert tn-form-alert--success"
              role="status"
              style={{ marginBottom: 16 }}
            >
              {emailNotice}
            </div>
          )}
          <ProfileForm
            initialValues={profileValues}
            onSubmit={handleProfileSubmit}
            loading={profileSaving || profileLoading}
            serverError={profileError}
            successMessage={profileSuccess}
            emailAction={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openEmailModal}
              >
                Change Email
              </Button>
            }
          />
        </div>

        <div className="tn-admin-panel">
          <h2>Security &amp; Password</h2>
          <ChangePasswordForm
            onSubmit={handlePasswordSubmit}
            loading={passwordSaving}
            serverError={passwordError}
            successMessage={passwordSuccess}
          />
        </div>
      </div>

      <Modal
        isOpen={emailModalOpen}
        onClose={closeEmailModal}
        title="Change Email Address"
        subtitle="A verification link will be sent to the new email address."
        size="sm"
      >
        <form className="tn-form" onSubmit={handleEmailSubmit} noValidate>
          {emailError && (
            <div className="tn-form-alert tn-form-alert--error" role="alert">
              {emailError}
            </div>
          )}

          <Input
            label="Current Password"
            type="password"
            name="currentPassword"
            placeholder="Enter current password"
            value={emailForm.currentPassword}
            onChange={handleEmailFormChange}
            error={emailErrors.currentPassword}
            required
            showPasswordToggle
            autoComplete="current-password"
          />

          <Input
            label="New Email Address"
            type="email"
            name="newEmail"
            placeholder="name@example.com"
            value={emailForm.newEmail}
            onChange={handleEmailFormChange}
            error={emailErrors.newEmail}
            required
            autoComplete="email"
          />

          <Input
            label="Confirm New Email Address"
            type="email"
            name="confirmNewEmail"
            placeholder="Re-enter new email address"
            value={emailForm.confirmNewEmail}
            onChange={handleEmailFormChange}
            error={emailErrors.confirmNewEmail}
            required
            autoComplete="email"
          />

          <div className="tn-modal-footer" style={{ padding: 0 }}>
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={closeEmailModal}
              disabled={emailSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={emailSubmitting}
            >
              Send Verification Link
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}