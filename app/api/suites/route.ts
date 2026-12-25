import { NextResponse } from "next/server";
import { db, qrCodes, suites } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { checkQrQuota } from "@/lib/billing";
import { newShortCode, RESERVED_CODES } from "@/lib/shortcode";
import { POLICIES, enforce } from "@/lib/rate-limit";
import { mailConfigured } from "@/lib/mailer";
import { toUrl } from "@/lib/qr-types";
import { MAX_PLACES, SET_KINDS, docTarget } from "@/lib/sets";

function code() {
  let c = newShortCode();
  while (RESERVED_CODES.has(c)) c = newShortCode();
  return c;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Creates a set: one code per place (or a single shared one), plus optional
// feedback and Google review codes, all grouped under one suite.
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // One request here mints many QR codes, so it's capped harder than a single
  // create and gated on verification for the same anti-abuse reason.
  const limited = enforce(req, "suite-create", POLICIES.billing, user.id);
  if (limited) return limited;

  // Fails open when SMTP is unconfigured — see the note in api/qrcodes.
  if (!user.emailVerifiedAt && mailConfigured()) {
    return NextResponse.json(
      {
        error: "Confirm your email address before creating QR codes.",
        needsVerification: true,
      },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const kind = Object.hasOwn(SET_KINDS, String(body?.kind)) ? String(body.kind) : "restaurant";
  const def = SET_KINDS[kind];
  const name = text(body?.name, 80);
  if (!name) return NextResponse.json({ error: "Type a name first." }, { status: 400 });

  const isFile = body?.menu?.kind === "pdf";
  const rawUrl = text(body?.menu?.url, 2000);
  const menuUrl = isFile ? rawUrl : (toUrl(rawUrl) ?? "");
  const target = docTarget(menuUrl, isFile);
  if (!target) {
    return NextResponse.json(
      { error: isFile ? `Upload your ${def.doc} as a PDF or a photo.` : "That link doesn't look right. Copy it again from your browser." },
      { status: 400 }
    );
  }

  const tables = Math.min(MAX_PLACES, Math.max(0, Math.trunc(Number(body?.tables) || 0)));
  const place = text(body?.place, 24) || def.place;
  const wantFeedback = Boolean(body?.feedback?.enabled);
  const wantReview = Boolean(body?.review?.enabled);
  const rawReview = text(body?.feedback?.googleReviewUrl, 2000) || text(body?.review?.googleReviewUrl, 2000);
  const googleReviewUrl = toUrl(rawReview) ?? "";
  if ((rawReview || wantReview) && !googleReviewUrl) {
    return NextResponse.json(
      { error: rawReview ? "That Google review link doesn't look right." : "Add your Google review link, or untick the review code." },
      { status: 400 }
    );
  }

  const toCreate = (tables > 0 ? tables : 1) + (wantFeedback ? 1 : 0) + (wantReview ? 1 : 0);
  const quota = await checkQrQuota(user.id, user.plan, toCreate);
  if (!quota.ok) {
    return NextResponse.json(
      {
        error: `This makes ${toCreate} codes and your plan has room for ${Math.max(0, quota.limit - quota.used)}. Use fewer, or choose a bigger plan.`,
        upgrade: true,
      },
      { status: 402 }
    );
  }

  const [suite] = await db
    .insert(suites)
    .values({
      userId: user.id,
      name,
      kind,
      settings: { menuKind: isFile ? "pdf" : "url", menuUrl, place, tables: String(tables), googleReviewUrl },
    })
    .returning();

  const rows: (typeof qrCodes.$inferInsert)[] = [];

  if (tables > 0) {
    for (let i = 1; i <= tables; i++) {
      rows.push({
        userId: user.id,
        suiteId: suite.id,
        role: "table",
        code: code(),
        name: `${place} ${i}`,
        type: target.type,
        payload: target.payload,
        destination: menuUrl,
      });
    }
  } else {
    rows.push({
      userId: user.id,
      suiteId: suite.id,
      role: "menu",
      code: code(),
      name: def.doc[0].toUpperCase() + def.doc.slice(1),
      type: target.type,
      payload: target.payload,
      destination: menuUrl,
    });
  }

  if (wantFeedback) {
    const c = code();
    rows.push({
      userId: user.id,
      suiteId: suite.id,
      role: "feedback",
      code: c,
      name: "Feedback",
      type: "feedback",
      payload: {
        question: `How was ${name}?`,
        ...(googleReviewUrl ? { googleReviewUrl } : {}),
      },
      destination: `/f/${c}`,
    });
  }

  if (wantReview) {
    rows.push({
      userId: user.id,
      suiteId: suite.id,
      role: "review",
      code: code(),
      name: "Google Reviews",
      type: "website",
      payload: { url: googleReviewUrl },
      destination: googleReviewUrl,
    });
  }

  await db.insert(qrCodes).values(rows.map((r) => ({ ...r, shape: "rounded" })));

  return NextResponse.json({ id: suite.id, qrCount: rows.length });
}
