import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

const TITLE = "QRVeda: QR codes you can change after printing";
const DESCRIPTION =
  "Make a QR code free, with no account. Need to change the link after you print it? Make it editable. No trial, no scan limits, and codes keep working if you cancel.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: TITLE, template: "%s | QRVeda" },
  description: DESCRIPTION,
  applicationName: "QRVeda",
  openGraph: { type: "website", siteName: "QRVeda", title: TITLE, description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

export const viewport: Viewport = { themeColor: "#1f7556" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Browser extensions (grammar checkers etc.) inject attributes into <html>
    // before React hydrates; suppress that one-level mismatch warning.
    <html lang="en" className={nunito.variable} suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
