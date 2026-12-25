"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  QrCode,
  Plus,
  Store,
  Sparkles,
} from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/qrcodes", label: "My codes", icon: QrCode },
  { href: "/sets", label: "Business", icon: Store },
  { href: "/billing", label: "Plan", icon: Sparkles },
];

function isActive(pathname: string, href: string) {
  if (href === "/qrcodes") {
    return pathname.startsWith("/qrcodes") && pathname !== "/qrcodes/new";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="flex-1 p-3 space-y-1">
      {LINKS.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 font-bold transition-colors ${
              active
                ? "bg-brand-100 text-brand-800"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            <l.icon className={`w-5 h-5 ${active ? "text-brand-600" : "text-gray-400"}`} />
            {l.label}
          </Link>
        );
      })}
      <div className="pt-3">
        <Link
          href="/qrcodes/new"
          className="btn w-full"
        >
          <Plus className="w-5 h-5" /> New code
        </Link>
      </div>
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur shadow-[0_-4px_20px_#1f2d2712] grid grid-cols-5">
      {[...LINKS.slice(0, 2), { href: "/qrcodes/new", label: "New", icon: Plus }, ...LINKS.slice(2)].map(
        (l) => {
          const active =
            l.href === "/qrcodes/new"
              ? pathname === "/qrcodes/new"
              : isActive(pathname, l.href);
          const isNew = l.href === "/qrcodes/new";
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-col items-center justify-end gap-0.5 pb-2 pt-2.5 text-xs font-bold whitespace-nowrap ${
                active ? "text-brand-700" : "text-gray-500"
              }`}
            >
              {isNew ? (
                <span className="bg-brand-600 text-white rounded-full p-2.5 -mt-7 shadow-soft ring-4 ring-page">
                  <l.icon className="w-6 h-6" />
                </span>
              ) : (
                <l.icon className="w-6 h-6" />
              )}
              {l.label}
            </Link>
          );
        }
      )}
    </nav>
  );
}
