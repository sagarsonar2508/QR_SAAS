import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { desc } from "drizzle-orm";
import { db, qrCodes } from "@/db";
import { requireUser } from "@/lib/auth";
import { codesWhere, isId } from "@/lib/codes";
import PrintSheet from "@/components/qr/PrintSheet";

export const metadata: Metadata = { title: "Print", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const WORDS: Record<string, string> = {
  pdf: "Scan for the menu", feedback: "How did we do?", whatsapp: "Chat with us", phone: "Call us",
  upi: "Scan to pay", wifi: "Free WiFi", vcard: "Save my contact", app: "Get the app", location: "Find us",
};

/** Signs and stickers for one code (?id=) or a whole label (?label=). */
export default async function PrintCodesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; label?: string }>;
}) {
  const user = await requireUser();
  const { id, label } = await searchParams;
  if (id ? !isId(id) : !label) notFound();

  const rows = await db
    .select({ id: qrCodes.id, name: qrCodes.name, type: qrCodes.type })
    .from(qrCodes)
    .where(codesWhere(user.id, { id, label }))
    .orderBy(desc(qrCodes.createdAt))
    .limit(500);
  if (!rows.length) notFound();

  return (
    <PrintSheet
      codes={rows}
      words={WORDS[rows[0].type] ?? "Scan me"}
      back={id ? `/qrcodes/${id}` : `/qrcodes?label=${encodeURIComponent(label!)}`}
    />
  );
}
