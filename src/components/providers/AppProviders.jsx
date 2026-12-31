"use client";

import { Suspense } from "react";
import { ThemeProvider } from "../../context/ThemeContext";
import { AuthProvider } from "../../context/AuthContext";
import { NotificationProvider } from "../../context/NotificationContext";
import ScrollToTop from "../common/ScrollToTop";
import SessionRedirector from "../auth/SessionRedirector";

export default function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <ScrollToTop />
          <SessionRedirector />
          <Suspense fallback={null}>{children}</Suspense>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
