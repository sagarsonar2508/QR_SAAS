import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db, qrCodes, suites } from "@/db";
import { getSessionUser } from "@/lib/auth";

/** Points every table (or the single menu code) at a new menu. */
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
  const menuUrl = typeof body?.menuUrl === "string" ? body.menuUrl.trim() : "";
  const isPdf = suite.settings.menuKind === "pdf";
  const valid = isPdf ? /^\/files\/[\w-]+\.pdf$/.test(menuUrl) : /^https?:\/\/\S+$/i.test(menuUrl);
  if (!valid) {
    return NextResponse.json(
      { error: isPdf ? "Please upload the menu as a PDF." : "Enter a full link starting with https://" },
      { status: 400 }
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .update(qrCodes)
      .set({
        destination: menuUrl,
        payload: isPdf ? { fileUrl: menuUrl } : { url: menuUrl },
        updatedAt: new Date(),
      })
      .where(and(eq(qrCodes.suiteId, suite.id), inArray(qrCodes.role, ["table", "menu"])));
    await tx
      .update(suites)
      .set({ settings: { ...suite.settings, menuUrl } })
      .where(eq(suites.id, suite.id));
  });
  return NextResponse.json({ ok: true });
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
