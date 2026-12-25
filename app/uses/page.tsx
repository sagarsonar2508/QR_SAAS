import type { Metadata } from "next";
import { MORE_USES, USES } from "@/lib/marketing/uses-content";
import { useLook } from "@/components/site/looks";
import { LinkCards, SitePage } from "@/components/site/parts";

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
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
        <h1 className="sign-type text-3xl sm:text-5xl">Good uses for a code you can change</h1>
        <p className="mb-8 mt-3 max-w-xl text-lg text-gray-600">Anything that stays printed longer than its web page stays the same.</p>
        <LinkCards items={all.map((u) => ({ href: u.href, title: u.name, text: u.line, ...useLook(u.href) }))} />
      </div>
    </SitePage>
  );
}
