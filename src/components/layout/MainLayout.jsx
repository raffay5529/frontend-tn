"use client";

import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout({ children }) {
  return (
    <div className="tn-main-layout">
      <Navbar />
      <main className="tn-main-content">{children}</main>
      <Footer />
    </div>
  );
}
