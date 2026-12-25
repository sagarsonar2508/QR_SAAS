import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { Block, Faq } from "@/lib/marketing/blocks";
import { plainText } from "@/lib/marketing/blocks";
import { Inline } from "@/components/marketing/Prose";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { renderQrSvg } from "@/lib/qr-render";
import { siteUrl } from "@/lib/site";
import type { Look } from "./looks";
import Tile from "./Tile";

export type { Block };

export function SitePage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so no text in the data can close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const faqLd = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: plainText(f.a) },
  })),
});

export const crumbsLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: `${siteUrl()}${c.path}`,
  })),
});

export function Faqs({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="space-y-3">
      {faqs.map((f) => (
        <details key={f.q} className="card group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-600 transition-transform group-open:rotate-180" />
          </summary>
          <p className="max-w-2xl px-5 pb-5 leading-7 text-gray-600">
            <Inline text={f.a} />
          </p>
        </details>
      ))}
    </div>
  );
}

/** Big tappable cards, each with its own icon. */
export function LinkCards({ items, cols = 2 }: { items: ({ href: string; title: string; text: string } & Look)[]; cols?: 2 | 3 }) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map((c) => (
        <li key={c.href}>
          <Link href={c.href} className="card flex h-full items-start gap-4 p-5">
            <Tile icon={c.icon} tone={c.tone} />
            <span className="min-w-0">
              <span className="block text-lg font-bold">{c.title}</span>
              <span className="text-gray-600">{c.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A printed sticker: the code with its words underneath. */
export function Sticker({ words, href = "https://qrveda.com", className = "" }: { words: string; href?: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-3xl bg-white shadow-lift ${className}`}>
      <div
        aria-hidden="true"
        className="p-3 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: renderQrSvg(href, { fg: "#1f2d27", size: 400, shape: "rounded" }) }}
      />
      <p className="bg-brand-600 px-3 py-3 text-center text-lg font-bold text-white">{words}</p>
    </div>
  );
}

/** One sticker, and the list of places it opens over time. */
export function ChangeTable({ rows }: { rows: { when: string; opens: string }[] }) {
  return (
    <dl className="card divide-y divide-gray-100 px-5">
      {rows.map((r) => (
        <div key={r.when} className="grid gap-x-6 py-4 sm:grid-cols-[11rem_1fr]">
          <dt className="font-bold text-brand-700">{r.when}</dt>
          <dd>{r.opens}</dd>
        </div>
      ))}
    </dl>
  );
}
