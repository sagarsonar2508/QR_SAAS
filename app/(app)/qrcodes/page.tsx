import Link from "next/link";
import { count, countDistinct, desc, eq } from "drizzle-orm";
import { Plus, QrCode, Sparkles } from "lucide-react";
import { db, qrCodes, scans } from "@/db";
import { requireUser } from "@/lib/auth";
import { codesWhere, labelsOf } from "@/lib/codes";
import { QR_TYPES } from "@/lib/qr-types";
import { appUrl } from "@/lib/qr-image";
import TypeIcon from "@/components/qr/TypeIcon";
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">QR Codes</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {totals.codes} {totals.codes === 1 ? "code" : "codes"}, {totals.scans} scans
          </p>
        </div>
        <Link
          href="/qrcodes/new"
          className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl px-4 py-2"
        >
          <Plus className="w-4 h-4" /> New QR Code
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
              className="min-w-0 flex-1 border-2 border-ink bg-white px-3 py-2 text-base"
            />
            <button className="border-2 border-ink bg-white px-4 font-semibold hover:bg-sign">Search</button>
          </form>
          {labels.length > 0 && (
            <nav aria-label="Labels" className="flex flex-wrap gap-2 text-sm font-semibold">
              {[{ label: "", n: 0 }, ...labels].map((l) => (
                <Link
                  key={l.label}
                  href={link({ label: l.label })}
                  aria-current={l.label === label ? "true" : undefined}
                  className={`border-2 border-ink px-3 py-1.5 ${l.label === label ? "bg-ink text-white" : "bg-white hover:bg-sign"}`}
                >
                  {l.label ? `${l.label} (${l.n})` : "All"}
                </Link>
              ))}
            </nav>
          )}
          <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold underline underline-offset-4">
            <Link href="/qrcodes/bulk">Make many from a spreadsheet</Link>
            {label && <Link href={`/print/codes${forLabel}`}>Print this group</Link>}
            <a href={`/api/qrcodes/export${forLabel}`}>Download codes (ZIP)</a>
            <a href={`/api/scans/export${forLabel}`}>Download scans (CSV)</a>
          </p>
        </div>
      )}

      {rows.length === 0 && filtered ? (
        <p>
          Nothing found. <Link href="/qrcodes" className="font-semibold underline underline-offset-4">Show all codes</Link>
        </p>
      ) : rows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-14 text-center">
          <span className="inline-flex bg-brand-50 text-brand-500 rounded-2xl p-4 mb-4">
            <QrCode className="w-8 h-8" />
          </span>
          <p className="text-gray-900 font-semibold mb-1">No QR codes yet</p>
          <p className="text-sm text-gray-500 mb-5">
            Create your first dynamic QR — you can change where it points anytime.
          </p>
          <Link
            href="/qrcodes/new"
            className="inline-flex items-center gap-1.5 bg-brand-600 text-white text-sm font-semibold rounded-xl px-4 py-2"
          >
            <Plus className="w-4 h-4" /> Create your first QR code
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((qr) => (
            <div
              key={qr.id}
              className="group bg-white rounded-2xl border border-gray-200 p-4 hover:border-brand-200 transition-all"
            >
              <Link href={`/qrcodes/${qr.id}`} className="flex gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/qrcodes/${qr.id}/image?format=svg`}
                  loading="lazy"
                  alt={qr.name}
                  className="w-20 h-20 rounded-xl border border-gray-100 shrink-0 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        qr.active ? "bg-emerald-500" : "bg-gray-300"
                      }`}
                      title={qr.active ? "Active" : "Paused"}
                    />
                    <span className="truncate">{qr.name}</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500 mt-1">
                    <TypeIcon type={qr.type} className="w-3.5 h-3.5" />
                    {QR_TYPES[qr.type]?.label ?? qr.type}
                    {!qr.isDynamic && (
                      <span className="bg-amber-50 text-amber-700 rounded px-1.5 py-0.5">
                        static
                      </span>
                    )}
                    {!qr.active && (
                      <span className="bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">
                        paused
                      </span>
                    )}
                    {qr.redirectRules && (
                      <span
                        className="inline-flex items-center gap-0.5 bg-brand-50 text-brand-700 rounded px-1.5 py-0.5"
                        title="Smart redirects active (schedule / device targeting)"
                      >
                        <Sparkles className="w-3 h-3" /> smart
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-700 mt-2 font-medium">
                    {qr.scanCount} scans
                  </p>
                </div>
              </Link>
              {qr.isDynamic && (
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <code className="text-xs text-gray-500 truncate">
                    {appUrl().replace(/^https?:\/\//, "")}/{qr.code}
                  </code>
                  <CopyButton text={`${appUrl()}/${qr.code}`} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-5 font-semibold">
          {page > 1 && <Link href={link({ page: String(page - 1) })} className="underline underline-offset-4">Newer</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={link({ page: String(page + 1) })} className="underline underline-offset-4">Older</Link>}
        </nav>
      )}
    </div>
  );
}
