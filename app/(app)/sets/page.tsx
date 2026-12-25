import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db, qrCodes, scans, suites } from "@/db";
import { requireUser } from "@/lib/auth";
import KindPicker from "@/components/sets/KindPicker";
import { kindLook } from "@/components/sets/kindLooks";
import Tile from "@/components/site/Tile";

export const metadata: Metadata = { title: "My business" };
export const dynamic = "force-dynamic";

export default async function SetsPage() {
  const user = await requireUser();

  const [rows, scanCounts] = await Promise.all([
    db
      .select({ id: suites.id, name: suites.name, kind: suites.kind, qrCount: count(qrCodes.id) })
      .from(suites)
      .leftJoin(qrCodes, eq(qrCodes.suiteId, suites.id))
      .where(eq(suites.userId, user.id))
      .groupBy(suites.id)
      .orderBy(desc(suites.createdAt)),
    db
      .select({ suiteId: qrCodes.suiteId, n: count(scans.id) })
      .from(qrCodes)
      .innerJoin(scans, eq(scans.qrId, qrCodes.id))
      .where(eq(qrCodes.userId, user.id))
      .groupBy(qrCodes.suiteId),
  ]);
  const scansOf = new Map(scanCounts.map((s) => [s.suiteId, Number(s.n)]));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="sign-type text-3xl">My business</h1>
          <p className="mt-1 text-gray-600">All the codes your place needs, made in one go and changed in one go.</p>
        </div>
        {rows.length > 0 && (
          <Link href="/sets/new" className="btn">
            <Plus className="h-5 w-5" /> Add another
          </Link>
        )}
      </div>

      {rows.length === 0 ? (
        <div>
          <h2 className="mb-4 text-xl font-bold">What do you run?</h2>
          <KindPicker />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((s) => (
            <li key={s.id}>
              <Link href={`/sets/${s.id}`} className="card flex items-center gap-4 p-5">
                <Tile {...kindLook(s.kind)} />
                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold">{s.name}</span>
                  <span className="text-gray-600">
                    {s.qrCount} codes, {scansOf.get(s.id) ?? 0} scans
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
