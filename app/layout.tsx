import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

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

export const viewport: Viewport = { themeColor: "#ffd400" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Browser extensions (grammar checkers etc.) inject attributes into <html>
    // before React hydrates; suppress that one-level mismatch warning.
    <html lang="en" suppressHydrationWarning>
      <body className={`${archivo.variable} antialiased`}>{children}</body>
    </html>
  );
}
