import type { Metadata } from "next";
import Link from "next/link";
import { MORE_USES, USES } from "@/lib/marketing/uses-content";
import { SitePage } from "@/components/site/parts";

export const metadata: Metadata = {
  title: "What to use an editable QR code for",
  description:
    "Restaurant menus, holiday rentals, product packaging, equipment manuals, print shops, events and more. What to print and what to put behind the code.",
  alternates: { canonical: "/uses" },
};

export default function UsesPage() {
  const all = [...USES.map((u) => ({ name: u.name, href: `/uses/${u.slug}`, line: u.line })), ...MORE_USES];
  return (
    <SitePage>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <h1 className="sign-type text-4xl sm:text-5xl">Good uses for a code you can change</h1>
        <p className="mt-4 max-w-xl text-lg">Anything that stays printed longer than its web page stays the same.</p>
        <ul className="mt-8 border-t-2 border-ink">
          {all.map((u) => (
            <li key={u.href} className="border-b border-[#d9d6c8]">
              <Link href={u.href} className="block py-4 hover:bg-sign">
                <span className="block text-xl font-bold">{u.name}</span>
                <span className="text-[#44423a]">{u.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SitePage>
  );
}
