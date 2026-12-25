import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db, qrCodes, suites } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { toUrl } from "@/lib/qr-types";
import { docTarget } from "@/lib/sets";

/** Points every place (or the single shared code) at a new document. */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const [suite] = await db
    .select()
    .from(suites)
    .where(and(eq(suites.id, id), eq(suites.userId, user.id)))
    .limit(1);
  if (!suite) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const raw = typeof body?.menuUrl === "string" ? body.menuUrl.trim() : "";
  const isFile = suite.settings.menuKind === "pdf";
  const menuUrl = isFile ? raw : (toUrl(raw) ?? "");
  const target = docTarget(menuUrl, isFile);
  if (!target) {
    return NextResponse.json(
      { error: isFile ? "Please upload a PDF or a photo." : "That link doesn't look right. Copy it again from your browser." },
      { status: 400 }
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .update(qrCodes)
      .set({
        destination: menuUrl,
        type: target.type,
        payload: target.payload,
        updatedAt: new Date(),
      })
      .where(and(eq(qrCodes.suiteId, suite.id), inArray(qrCodes.role, ["table", "menu"])));
    await tx
      .update(suites)
      .set({ settings: { ...suite.settings, menuUrl } })
      .where(eq(suites.id, suite.id));
  });
  return NextResponse.json({ ok: true, url: menuUrl });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [suite] = await db
    .select()
    .from(suites)
    .where(and(eq(suites.id, id), eq(suites.userId, user.id)))
    .limit(1);
  if (!suite) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Deleting a suite deletes its QRs — printed copies will stop working,
  // which the UI warns about before calling this.
  await db.delete(qrCodes).where(eq(qrCodes.suiteId, suite.id));
  await db.delete(suites).where(eq(suites.id, suite.id));

  return NextResponse.json({ ok: true });
}
