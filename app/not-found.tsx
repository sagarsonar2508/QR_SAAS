import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/site/Logo";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

// Rendered for notFound() calls and any route the app doesn't match.
export default function NotFound() {
  return (
    <div className="min-h-screen bg-mint flex items-center justify-center px-4 py-10">
      <div className="text-center max-w-md">
        <LogoMark className="mx-auto mb-6 h-14 w-14" />
        <h1 className="sign-type text-3xl mb-2">
          Page not found
        </h1>
        <p className="text-gray-600 mb-8">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="btn"
          >
            Go home
          </Link>
          <Link
            href="/dashboard"
            className="btn-soft"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
