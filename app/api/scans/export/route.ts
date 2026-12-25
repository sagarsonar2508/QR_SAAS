import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, qrCodes, scans } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { codesWhere, isId } from "@/lib/codes";
import { toCsv } from "@/lib/csv";
import { POLICIES, enforce } from "@/lib/rate-limit";

const MAX_ROWS = 50_000;

/** Scan report as a spreadsheet, for one code (?id=) or a label (?label=). */
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = enforce(req, "scan-export", POLICIES.write, user.id);
  if (limited) return limited;

  const params = new URL(req.url).searchParams;
  const id = params.get("id");
  if (id && !isId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const rows = await db
    .select({
      ts: scans.ts,
      name: qrCodes.name,
      label: qrCodes.label,
      code: qrCodes.code,
      device: scans.device,
      os: scans.os,
      browser: scans.browser,
      city: scans.city,
      country: scans.country,
    })
    .from(scans)
    .innerJoin(qrCodes, eq(scans.qrId, qrCodes.id))
    .where(codesWhere(user.id, { id, label: params.get("label") }))
    .orderBy(desc(scans.ts))
    .limit(MAX_ROWS);

  const csv = toCsv([
    ["Time (UTC)", "Code name", "Label", "Short code", "Device", "System", "Browser", "City", "Country"],
    ...rows.map((r) => [
      r.ts.toISOString().slice(0, 19).replace("T", " "),
      r.name, r.label, r.code, r.device, r.os, r.browser, r.city, r.country,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="scans.csv"',
      "Cache-Control": "no-store",
    },
  });
}
