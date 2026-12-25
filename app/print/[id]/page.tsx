import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, qrCodes, suites } from "@/db";
import { requireUser } from "@/lib/auth";
import { isId } from "@/lib/codes";
import { setKind } from "@/lib/sets";
import PrintSheet from "@/components/qr/PrintSheet";

export const metadata: Metadata = { title: "Print", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const OWN_WORDS: Record<string, string> = { feedback: "How did we do?", review: "Review us on Google" };

/** Every code of a business set, ready to print. */
export default async function PrintSetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!isId(id)) notFound();

  const [set] = await db
    .select()
    .from(suites)
    .where(and(eq(suites.id, id), eq(suites.userId, user.id)))
    .limit(1);
  if (!set) notFound();

  const codes = await db
    .select({ id: qrCodes.id, name: qrCodes.name, type: qrCodes.type, role: qrCodes.role })
    .from(qrCodes)
    .where(eq(qrCodes.suiteId, set.id))
    .orderBy(qrCodes.createdAt, qrCodes.id);
  if (!codes.length) notFound();
  codes.sort(
    (a, b) =>
      Number(Boolean(OWN_WORDS[a.role ?? ""])) - Number(Boolean(OWN_WORDS[b.role ?? ""])) ||
      a.name.localeCompare(b.name, "en", { numeric: true })
  );

  return (
    <PrintSheet
      codes={codes.map((c) => {
        const words = OWN_WORDS[c.role ?? ""];
        return { id: c.id, name: words ? set.name : c.name, type: c.type, words };
      })}
      words={`Scan for the ${setKind(set.kind).doc}`}
      back={`/sets/${set.id}`}
    />
  );
}
