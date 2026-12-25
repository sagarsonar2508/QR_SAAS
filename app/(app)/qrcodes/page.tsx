import Link from "next/link";
import { count, countDistinct, desc, eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db, qrCodes, scans } from "@/db";
import { requireUser } from "@/lib/auth";
import { codesWhere, labelsOf } from "@/lib/codes";
import { QR_TYPES } from "@/lib/qr-types";
import { appUrl } from "@/lib/qr-image";
import { typeLook } from "@/components/site/looks";
import CopyButton from "@/components/CopyButton";

export const dynamic = "force-dynamic";

const PER_PAGE = 60;

type Search = { q?: string; label?: string; page?: string };

export default async function QrListPage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await requireUser();
  const { q = "", label = "", page: rawPage } = await searchParams;
  const page = Math.max(1, Math.floor(Number(rawPage)) || 1);
  const where = codesWhere(user.id, { q: q.trim(), label });

  const [labels, [totals], rows] = await Promise.all([
    labelsOf(user.id),
    db
      .select({ codes: countDistinct(qrCodes.id), scans: count(scans.id) })
      .from(qrCodes)
      .leftJoin(scans, eq(scans.qrId, qrCodes.id))
      .where(where),
    db
      .select({
        id: qrCodes.id,
        name: qrCodes.name,
        type: qrCodes.type,
        code: qrCodes.code,
        label: qrCodes.label,
        active: qrCodes.active,
        isDynamic: qrCodes.isDynamic,
        redirectRules: qrCodes.redirectRules,
        createdAt: qrCodes.createdAt,
        scanCount: count(scans.id),
      })
      .from(qrCodes)
      .leftJoin(scans, eq(scans.qrId, qrCodes.id))
      .where(where)
      .groupBy(qrCodes.id)
      .orderBy(desc(qrCodes.createdAt))
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE),
  ]);
  const pages = Math.ceil(totals.codes / PER_PAGE);
  const filtered = Boolean(q.trim() || label);
  const link = (next: Search) => {
    const p = new URLSearchParams(Object.entries({ q, label, ...next }).filter(([, v]) => v) as [string, string][]);
    return p.size ? `/qrcodes?${p}` : "/qrcodes";
  };
  const forLabel = label ? `?label=${encodeURIComponent(label)}` : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="sign-type text-3xl">My codes</h1>
          <p className="mt-1 text-gray-600">
            {totals.codes} {totals.codes === 1 ? "code" : "codes"}, {totals.scans} scans
          </p>
        </div>
        <Link
          href="/qrcodes/new"
          className="btn"
        >
          <Plus className="h-5 w-5" /> Make a new code
        </Link>
      </div>

      {(filtered || rows.length > 0) && (
        <div className="space-y-3">
          <form action="/qrcodes" className="flex max-w-md gap-2">
            {label && <input type="hidden" name="label" value={label} />}
            <input
              type="search"
              name="q"
              defaultValue={q}
              aria-label="Search your codes"
              placeholder="Search by name or link"
              className="field min-w-0 flex-1"
            />
            <button className="btn-soft">Search</button>
          </form>
          {labels.length > 0 && (
            <nav aria-label="Groups" className="flex flex-wrap gap-2 font-bold">
              {[{ label: "", n: 0 }, ...labels].map((l) => (
                <Link
                  key={l.label}
                  href={link({ label: l.label })}
                  aria-current={l.label === label ? "true" : undefined}
                  className={`rounded-full px-4 py-2 ${l.label === label ? "bg-brand-600 text-white" : "bg-white shadow-soft hover:bg-mint"}`}
                >
                  {l.label ? `${l.label} (${l.n})` : "All"}
                </Link>
              ))}
            </nav>
          )}
          <p className="flex flex-wrap gap-x-7 gap-y-2">
            <Link href="/qrcodes/bulk" className="link">Create from Excel</Link>
            {label && <Link href={`/print/codes${forLabel}`} className="link">Print this group</Link>}
            <a href={`/api/qrcodes/export${forLabel}`} className="link">Download all codes</a>
            <a href={`/api/scans/export${forLabel}`} className="link">Download scan list</a>
          </p>
        </div>
      )}

      {rows.length === 0 && filtered ? (
        <p>
          Nothing found. <Link href="/qrcodes" className="link">Show all codes</Link>
        </p>
      ) : rows.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-xl font-bold">You have no codes yet</p>
          <p className="mb-6 mt-1 text-gray-600">Make one now. You can change what it opens at any time.</p>
          <Link href="/qrcodes/new" className="btn">
            <Plus className="h-5 w-5" /> Make my first code
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((qr) => {
            const { icon: Icon } = typeLook(qr.type);
            const notes = [
              !qr.isDynamic && "Can't be changed",
              !qr.active && "Switched off",
              qr.redirectRules && "Opens different links",
            ].filter(Boolean);
            return (
              <li key={qr.id} className="card p-4">
                <Link href={`/qrcodes/${qr.id}`} className="flex items-center gap-4 rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/qrcodes/${qr.id}/image?format=svg`}
                    loading="lazy"
                    alt=""
                    className="h-24 w-24 shrink-0 rounded-2xl border border-gray-100"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-bold">{qr.name}</span>
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <Icon className="h-4 w-4 shrink-0" /> {QR_TYPES[qr.type]?.label ?? qr.type}
                    </span>
                    <span className="mt-1 block font-bold text-brand-700">{qr.scanCount} scans</span>
                    {notes.length > 0 && <span className="block text-sm text-gray-600">{notes.join(", ")}</span>}
                  </span>
                </Link>
                {qr.isDynamic && (
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                    <span className="truncate text-sm text-gray-600">
                      {appUrl().replace(/^https?:\/\//, "")}/{qr.code}
                    </span>
                    <CopyButton text={`${appUrl()}/${qr.code}`} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-5 font-bold">
          {page > 1 && <Link href={link({ page: String(page - 1) })} className="underline underline-offset-4">Newer</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={link({ page: String(page + 1) })} className="underline underline-offset-4">Older</Link>}
        </nav>
      )}
    </div>
  );
}
