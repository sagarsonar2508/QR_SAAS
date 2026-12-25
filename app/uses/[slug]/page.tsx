import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { USES, useBySlug } from "@/lib/marketing/uses-content";
import Prose from "@/components/marketing/Prose";
import { ChangeTable, Faqs, JsonLd, SitePage, Sticker, crumbsLd, faqLd } from "@/components/site/parts";

const START: Record<string, string> = {
  "restaurant-menus": "/restaurant/new",
  "shops-without-a-website": "/qrcodes/new?type=page",
  "signs-and-trails": "/qrcodes/bulk",
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = useBySlug((await params).slug);
  if (!page) return {};
  const url = `/uses/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { images: ["/opengraph-image"], title: page.title, description: page.description, url },
  };
}

export default async function UsePage({ params }: Props) {
  const page = useBySlug((await params).slug);
  if (!page) notFound();
  const user = await getSessionUser();
  const target = START[page.slug] ?? "/qrcodes/new?type=website";
  const start = user ? target : `/signup?next=${encodeURIComponent(target)}`;

  return (
    <SitePage>
      <JsonLd
        data={[
          crumbsLd([
            { name: "Uses", path: "/uses" },
            { name: page.name, path: `/uses/${page.slug}` },
          ]),
          faqLd(page.faqs),
        ]}
      />
      <section className="border-b-2 border-ink bg-sign">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 sm:py-14 md:grid-cols-[1fr_230px]">
          <div>
            <h1 className="sign-type text-4xl sm:text-5xl">{page.h1}</h1>
            <p className="mt-4 max-w-xl text-lg leading-8">{page.intro}</p>
            <Link href={start} className="mt-6 inline-block bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black">
              Make one free
            </Link>
          </div>
          <Sticker words={page.sticker} className="mx-auto w-48 rotate-2 md:w-full" />
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="sign-type mb-5 text-2xl">The same printed code, over time</h2>
        <ChangeTable rows={page.changes} />
        <div className="mt-10">
          <Prose blocks={page.blocks} />
        </div>
        <h2 className="sign-type mb-4 mt-14 text-2xl">Questions</h2>
        <Faqs faqs={page.faqs} />
        <p className="mt-10">
          <Link href={start} className="inline-block bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black">
            Make one free
          </Link>
          <Link href="/pricing" className="ml-5 font-semibold underline underline-offset-4">
            See prices
          </Link>
        </p>
        <nav aria-label="Other uses" className="mt-14 border-t-2 border-ink pt-5">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {USES.filter((u) => u.slug !== page.slug).map((u) => (
              <li key={u.slug}>
                <Link href={`/uses/${u.slug}`} className="font-semibold underline underline-offset-4">
                  {u.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </SitePage>
  );
}
