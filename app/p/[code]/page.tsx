import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import {
  AtSign, CalendarDays, FileText, Globe, Link2, Mail, MapPin, MessageCircle, Phone, Star,
} from "lucide-react";
import { db, qrCodes, users } from "@/db";
import { pageLinks, type PageLink } from "@/lib/qr-types";
import MadeWith from "@/components/MadeWith";

export const dynamic = "force-dynamic";

const ICONS: Record<PageLink["kind"], React.ComponentType<{ className?: string }>> = {
  menu: FileText, booking: CalendarDays, whatsapp: MessageCircle, phone: Phone, map: MapPin,
  review: Star, instagram: AtSign, website: Globe, email: Mail, link: Link2,
};

async function load(code: string) {
  const [row] = await db
    .select({ payload: qrCodes.payload, active: qrCodes.active, plan: users.plan })
    .from(qrCodes)
    .innerJoin(users, eq(users.id, qrCodes.userId))
    .where(and(eq(qrCodes.code, code), eq(qrCodes.type, "page")))
    .limit(1);
  return row?.active ? row : null;
}

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const row = await load((await params).code);
  return { title: { absolute: row?.payload.title ?? "Page not found" }, robots: { index: false, follow: false } };
}

/** The page behind a "links page" code: a business name and big buttons. */
export default async function LinksPage({ params }: Props) {
  const row = await load((await params).code);
  if (!row) notFound();
  const { title, about, hours, logoUrl } = row.payload;

  return (
    <main className="min-h-screen bg-[#f4f2e8] px-4 py-10">
      <div className="mx-auto max-w-md">
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="" className="mx-auto mb-5 h-24 w-24 rounded-full bg-white object-cover" />
        )}
        <h1 className="sign-type text-center text-3xl text-balance">{title}</h1>
        {about && <p className="mt-3 whitespace-pre-line text-center leading-7">{about}</p>}
        {hours && <p className="mt-3 whitespace-pre-line text-center text-sm font-semibold">{hours}</p>}
        <ul className="mt-7 space-y-3">
          {pageLinks(row.payload).map((l, i) => {
            const Icon = ICONS[l.kind];
            return (
              <li key={i}>
                <a
                  href={l.href}
                  rel="noopener nofollow"
                  className="flex min-h-14 items-center gap-4 border-2 border-ink bg-white px-4 py-3 font-semibold hover:bg-ink hover:text-white"
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 break-words">{l.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
        {row.plan === "free" && <MadeWith />}
      </div>
    </main>
  );
}
