import { NextResponse } from "next/server";
import { db, qrCodes } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { checkQrQuota } from "@/lib/billing";
import { MAX_BULK } from "@/lib/bulk";
import { cleanLabel, freshCode } from "@/lib/codes";
import { mailConfigured } from "@/lib/mailer";
import { toUrl } from "@/lib/qr-types";
import { POLICIES, enforce } from "@/lib/rate-limit";

/** Creates many link codes at once. Either every row is saved or none is. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limited = enforce(req, "qr-bulk", POLICIES.write, user.id);
  if (limited) return limited;

  if (!user.emailVerifiedAt && mailConfigured()) {
    return NextResponse.json(
      { error: "Confirm your email address before creating QR codes.", needsVerification: true },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const input: unknown[] = Array.isArray(body?.rows) ? body.rows : [];
  if (!input.length) return NextResponse.json({ error: "Add at least one row." }, { status: 400 });
  if (input.length > MAX_BULK) {
    return NextResponse.json({ error: `Add up to ${MAX_BULK.toLocaleString("en-US")} rows at a time.` }, { status: 400 });
  }

  const rows: (typeof qrCodes.$inferInsert)[] = [];
  for (const [i, raw] of input.entries()) {
    const r = (raw ?? {}) as Record<string, unknown>;
    const url = toUrl(typeof r.url === "string" ? r.url : "");
    if (!url) return NextResponse.json({ error: `Row ${i + 1} doesn't have a working link.` }, { status: 400 });
    const name = (typeof r.name === "string" ? r.name.trim() : "").slice(0, 120) || new URL(url).hostname;
    rows.push({
      userId: user.id,
      code: freshCode(),
      name,
      type: "website",
      payload: { url },
      destination: url,
      label: cleanLabel(r.label),
      // One statement gives every row the same time, and lists sort by time.
      createdAt: new Date(Date.now() - i),
    });
  }

  const quota = await checkQrQuota(user.id, user.plan, rows.length);
  if (!quota.bulk) {
    return NextResponse.json(
      { error: "Making codes from a list comes with the Business and Agency plans.", upgrade: true },
      { status: 402 }
    );
  }
  if (!quota.ok) {
    return NextResponse.json(
      {
        error: `This needs ${rows.length} codes and your plan has ${Math.max(0, quota.limit - quota.used)} left.`,
        upgrade: true,
      },
      { status: 402 }
    );
  }

  await db.insert(qrCodes).values(rows);
  return NextResponse.json({ created: rows.length });
}
