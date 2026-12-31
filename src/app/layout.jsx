import "../styles/variables.css";
import "../styles/components-styles/c-layout.css";
import "../styles/components-styles/c-common.css";
import "../styles/components-styles/c-property.css";
import "../styles/components-styles/c-form.css";
import "../styles/components-styles/c-dashboard.css";
import "../styles/pages-styles/p-public.css";
import "../styles/pages-styles/p-buyer.css";
import "../styles/pages-styles/p-seller.css";
import "../styles/pages-styles/p-admin.css";
import "../styles/pages-styles/p-auth.css";
import "../styles/global.css";
import "../styles/pages-styles/p-public/p-home.css";
import "../styles/pages-styles/p-public/p-properties.css";
import "../styles/pages-styles/p-public/p-services.css";
import "../styles/pages-styles/p-public/p-agents.css";
import "../styles/pages-styles/p-public/p-blog.css";
import "../styles/pages-styles/p-public/p-about.css";
import "../styles/pages-styles/p-public/p-contact.css";
import AppProviders from "../components/providers/AppProviders";

export const metadata = {
  title: "Trades Nexus | Real Estate",
  description:
    "Browse verified properties and manage real estate listings with Trades Nexus.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
