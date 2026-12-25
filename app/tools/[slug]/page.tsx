import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { TOOLS, toolBySlug } from "@/lib/marketing/tools-content";
import { TIERS } from "@/lib/billing/tiers";
import { MAKERS } from "@/lib/maker";
import { siteUrl } from "@/lib/site";
import QrMaker from "@/components/site/QrMaker";
import { Faqs, JsonLd, SitePage, crumbsLd, faqLd } from "@/components/site/parts";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = toolBySlug((await params).slug);
  if (!tool) return {};
  const url = `/tools/${tool.slug}`;
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: url },
    openGraph: { images: ["/opengraph-image"], title: tool.title, description: tool.description, url },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = toolBySlug((await params).slug);
  if (!tool) notFound();
  const user = await getSessionUser();
  const editable = Boolean(MAKERS[tool.maker].editable);

  return (
    <SitePage>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: tool.name,
            description: tool.description,
            url: `${siteUrl()}/tools/${tool.slug}`,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          crumbsLd([
            { name: "Free makers", path: "/tools" },
            { name: tool.name, path: `/tools/${tool.slug}` },
          ]),
          faqLd(tool.faqs),
        ]}
      />
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-7 sm:pt-12">
        <h1 className="sign-type text-3xl sm:text-5xl">{tool.h1}</h1>
        <p className="mb-6 mt-3 max-w-2xl text-lg text-gray-600">{tool.intro}</p>
        <QrMaker start={tool.maker} only signedIn={Boolean(user)} />

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          <section className="card p-6 sm:p-8">
            <h2 className="sign-type mb-4 text-2xl">How to do it</h2>
            <ol className="list-decimal space-y-3 pl-5 leading-7 marker:font-bold marker:text-brand-600">
              {tool.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>
          <section className="card p-6 sm:p-8">
            <h2 className="sign-type mb-4 text-2xl">Worth knowing</h2>
            <dl className="space-y-4 leading-7">
              {tool.tips.map((t) => (
                <div key={t.title}>
                  <dt className="font-bold">{t.title}</dt>
                  <dd className="text-gray-600">{t.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {editable && (
          <section className="mt-5 rounded-2xl bg-mint p-6 sm:p-8">
            <h2 className="sign-type text-2xl">Might it change after you print?</h2>
            <p className="mt-2 max-w-2xl leading-7">
              Fill in the maker above and press “Make it editable, free”. You can change where the printed code goes and
              see how many people scanned it. {TIERS.free.qrLimit} editable codes are free, with no time limit.
            </p>
          </section>
        )}

        <section className="mt-14">
          <h2 className="sign-type mb-4 text-2xl">Questions</h2>
          <Faqs faqs={tool.faqs} />
        </section>

        <nav aria-label="Other free makers" className="mt-14">
          <h2 className="sign-type mb-3 text-2xl">Other free makers</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {TOOLS.filter((t) => t.slug !== tool.slug).map((t) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} className="link">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </SitePage>
  );
}
