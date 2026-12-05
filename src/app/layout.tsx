import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rajasthan eMitra — ई-मित्र फ़ॉर्म सहायक",
  description:
    "Multi-tenant form filling platform for e-Mitra kiosk operators in Rajasthan. Fill, print and share government forms on the original templates.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
