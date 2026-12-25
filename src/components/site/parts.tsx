import type { Block, Faq } from "@/lib/marketing/blocks";
import { plainText } from "@/lib/marketing/blocks";
import { Inline } from "@/components/marketing/Prose";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { renderQrSvg } from "@/lib/qr-render";
import { siteUrl } from "@/lib/site";

export type { Block };

export function SitePage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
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
    <div className="border-t-2 border-ink">
      {faqs.map((f) => (
        <details key={f.q} className="group border-b border-[#d9d6c8]">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden="true" className="text-2xl leading-none transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="max-w-2xl pb-5 leading-7 text-[#44423a]">
            <Inline text={f.a} />
          </p>
        </details>
      ))}
    </div>
  );
}

/** A printed sticker: the code with its words underneath. */
export function Sticker({ words, href = "https://qrveda.com", className = "" }: { words: string; href?: string; className?: string }) {
  return (
    <div className={`bg-white shadow-[0_1px_0_#0002,0_10px_24px_#0002] ${className}`}>
      <div
        aria-hidden="true"
        className="p-2 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: renderQrSvg(href, { fg: "#161613", size: 400 }) }}
      />
      <p className="bg-ink px-3 py-2.5 text-center font-bold text-white">{words}</p>
    </div>
  );
}

/** One sticker, and the list of places it opens over time. */
export function ChangeTable({ rows }: { rows: { when: string; opens: string }[] }) {
  return (
    <dl className="border-t-2 border-ink">
      {rows.map((r) => (
        <div key={r.when} className="grid gap-x-6 border-b border-ink/25 py-3.5 sm:grid-cols-[11rem_1fr]">
          <dt className="font-bold">{r.when}</dt>
          <dd>{r.opens}</dd>
        </div>
      ))}
    </dl>
  );
}
