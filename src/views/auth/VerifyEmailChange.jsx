"use client";

import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "@/lib/router";
import authService from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";

export default function VerifyEmailChange() {
  const { token = "" } = useParams();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [message, setMessage] = useState("");
  const attemptedRef = useRef(false);

  useEffect(() => {
    if (attemptedRef.current) return;
    attemptedRef.current = true;

    const verify = async () => {
      if (!/^[a-f\d]{64}$/i.test(token)) {
        setStatus("error");
        setMessage(
          "This verification link is invalid. Request a new one from your profile settings."
        );
        return;
      }

      try {
        const response = await authService.verifyEmailChange(token);
        if (!response?.success) {
          throw new Error(
            response?.message || "Unable to verify the email change."
          );
        }

        // Refresh the stored session user so the new email shows immediately.
        try {
          await refreshUser();
        } catch {
          // Session refresh is best-effort; the email change already succeeded.
        }

        setStatus("success");
        setMessage(response.message || "Email address updated successfully.");
      } catch (error) {
        setStatus("error");
        setMessage(
          error?.data?.message ||
            error?.message ||
            "This verification link is invalid or has expired. Request a new one from your profile settings."
        );
      }
    };

    verify();
  }, [token, refreshUser]);

  return (
    <div className="tn-auth-page">
      <div className="tn-auth-card">
        <div className="tn-auth-header">
          <Link to="/" className="tn-auth-brand">
            <span className="tn-brand-monogram">TN</span>
            <span className="tn-brand-name">TRADES NEXUS</span>
          </Link>
          <span className="tn-auth-kicker">Email Verification</span>
          <h1>Change Email Address</h1>
          <p>Confirming your new email address.</p>
        </div>

        <div className="tn-auth-recovery-box">
          {status === "loading" && (
            <p className="tn-help-text">Verifying your email change…</p>
          )}

          {status === "success" && (
            <>
              <div
                className="tn-form-alert tn-form-alert--success"
                role="status"
              >
                {message}
              </div>
              <Link to="/admin/profile" className="tn-auth-back-link">
                Back to Profile Settings
              </Link>
            </>
          )}

          {status === "error" && (
            <>
              <div className="tn-form-alert tn-form-alert--error" role="alert">
                {message}
              </div>
              <Link to="/admin/profile" className="tn-auth-back-link">
                Back to Profile Settings
              </Link>
              <Link to="/login" className="tn-auth-back-link">
                Back to Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
