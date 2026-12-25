import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/site/Logo";
import { redirect } from "next/navigation";
import { CircleUserRound, Globe, LogOut, ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin/auth";
import { SidebarNav, MobileNav } from "@/components/AppNav";
import VerifyBanner from "@/components/VerifyBanner";
import { mailConfigured } from "@/lib/mailer";

// Private app surface — keep it out of search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-page">
      <aside className="fixed inset-y-0 left-0 w-60 bg-white shadow-soft hidden md:flex flex-col">
        <Link href="/" aria-label="QRVeda website" className="flex items-center gap-2.5 px-5 h-20">
          <Logo />
        </Link>

        <SidebarNav />

        <Link href="/" className="mx-3 mb-3 flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-gray-600 hover:bg-gray-100 hover:text-ink">
          <Globe className="h-5 w-5 text-gray-400" /> QRVeda website
        </Link>

        <div className="p-3 border-t border-gray-100">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-gray-50">
            <span className="w-8 h-8 shrink-0 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
              {initials || "U"}
            </span>
            <Link href="/account" className="min-w-0 flex-1" title="Your account">
              <span className="block text-sm font-medium text-gray-900 truncate leading-tight">
                {user.name}
              </span>
              <span className="block text-xs text-gray-500 truncate">{user.email}</span>
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button
                className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
          <p className="px-2 pt-1.5 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold capitalize text-brand-700 bg-brand-50 rounded-full px-2 py-0.5">
              {user.plan} plan
            </span>
            {isAdminUser(user) && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-gray-900 hover:bg-gray-700 rounded-full px-2 py-0.5"
              >
                <ShieldCheck className="w-3 h-3" /> Admin
              </Link>
            )}
          </p>
        </div>
      </aside>

      {/* Mobile top bar + bottom tab bar */}
      <header className="md:hidden sticky top-0 z-10 bg-white/95 backdrop-blur shadow-soft flex items-center justify-between px-4 h-16">
        <Link href="/" aria-label="QRVeda website" className="flex items-center gap-2">
          <Logo />
        </Link>
        <Link href="/account" className="flex items-center gap-1.5 p-2 text-sm font-bold text-gray-600 hover:text-ink">
          <CircleUserRound className="h-5 w-5" /> Account
        </Link>
      </header>
      <MobileNav />

      <main className="md:pl-60">
        <div className="max-w-6xl mx-auto p-4 pb-32 pt-6 md:p-10">
          {!user.emailVerifiedAt && mailConfigured() && <VerifyBanner email={user.email} />}
          {children}
        </div>
      </main>
    </div>
  );
}
