import Link from "next/link";
import { notFound } from "next/navigation";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { ArrowLeft, Printer } from "lucide-react";
import { db, feedback, qrCodes, scans, suites } from "@/db";
import { requireUser } from "@/lib/auth";
import { isId } from "@/lib/codes";
import { setKind } from "@/lib/sets";
import FeedbackList from "@/components/FeedbackList";
import Stat from "@/components/Stat";
import DeleteSetButton from "@/components/sets/DeleteSetButton";
import FileUpdate from "@/components/sets/FileUpdate";
import { kindLook } from "@/components/sets/kindLooks";
import Tile from "@/components/site/Tile";

export const dynamic = "force-dynamic";

export default async function SetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!isId(id)) notFound();

  const [set] = await db
    .select()
    .from(suites)
    .where(and(eq(suites.id, id), eq(suites.userId, user.id)))
    .limit(1);
  if (!set) notFound();
  const def = setKind(set.kind);

  const codes = await db
    .select({ id: qrCodes.id, name: qrCodes.name, role: qrCodes.role, scanCount: count(scans.id) })
    .from(qrCodes)
    .leftJoin(scans, eq(scans.qrId, qrCodes.id))
    .where(eq(qrCodes.suiteId, set.id))
    .groupBy(qrCodes.id)
    .orderBy(qrCodes.createdAt, qrCodes.id);
  // One insert gives every code the same time, so "Table 10" is sorted by number.
  const order = ["table", "menu", "feedback", "review"];
  codes.sort(
    (a, b) =>
      order.indexOf(a.role ?? "") - order.indexOf(b.role ?? "") || a.name.localeCompare(b.name, "en", { numeric: true })
  );

  const total = codes.reduce((s, q) => s + Number(q.scanCount), 0);
  const busiest = codes
    .filter((q) => q.role === "table" && Number(q.scanCount) > 0)
    .sort((a, b) => Number(b.scanCount) - Number(a.scanCount))[0];

  const feedbackIds = codes.filter((q) => q.role === "feedback").map((q) => q.id);
  const entries = feedbackIds.length
    ? await db
        .select()
        .from(feedback)
        .where(inArray(feedback.qrId, feedbackIds))
        .orderBy(desc(feedback.createdAt))
        .limit(30)
    : [];

  return (
    <div className="space-y-6">
      <Link href="/sets" className="inline-flex items-center gap-1.5 font-bold text-gray-600 hover:text-ink">
        <ArrowLeft className="h-5 w-5" /> My business
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="sign-type flex min-w-0 items-center gap-4 text-2xl sm:text-3xl">
          <Tile {...kindLook(set.kind)} /> {set.name}
        </h1>
        <Link href={`/print/${set.id}`} className="btn">
          <Printer className="h-5 w-5" /> Print the codes
        </Link>
      </div>

      <FileUpdate
        setId={set.id}
        doc={def.doc}
        isFile={set.settings.menuKind === "pdf"}
        url={set.settings.menuUrl ?? ""}
      />

      <div className="grid grid-cols-2 gap-4">
        <Stat label="Total scans">{total}</Stat>
        <Stat label="Scanned most">{busiest?.name ?? "No scans yet"}</Stat>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="mb-4 text-xl font-bold">Your {codes.length} codes</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {codes.map((q) => (
            <li key={q.id}>
              <Link href={`/qrcodes/${q.id}`} className="flex items-center gap-4 rounded-2xl bg-gray-50 p-3 hover:bg-mint">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/qrcodes/${q.id}/image?format=svg`} loading="lazy" alt="" className="h-16 w-16 shrink-0 rounded-xl bg-white" />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{q.name}</span>
                  <span className="text-gray-600">{q.scanCount} scans</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {feedbackIds.length > 0 && (
        <FeedbackList entries={entries} empty="Nothing yet. Put the feedback code where people finish their visit." />
      )}

      <DeleteSetButton setId={set.id} name={set.name} />
    </div>
  );
}
