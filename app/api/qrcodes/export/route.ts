import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db, qrCodes } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { codesWhere } from "@/lib/codes";
import { toCsv } from "@/lib/csv";
import { appUrl, qrContentFor, qrSvg } from "@/lib/qr-image";
import { POLICIES, enforce } from "@/lib/rate-limit";
import { Zip } from "@/lib/zip";

/** Every code as an SVG, plus a list a print shop can merge from. */
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = enforce(req, "qr-export", POLICIES.write, user.id);
  if (limited) return limited;

  const label = new URL(req.url).searchParams.get("label");
  const rows = await db.select().from(qrCodes).where(codesWhere(user.id, { label })).orderBy(desc(qrCodes.createdAt));
  if (!rows.length) return NextResponse.json({ error: "No codes to download" }, { status: 404 });

  const zip = new Zip();
  const list: string[][] = [["Name", "Label", "Short link", "Opens", "File"]];
  for (const qr of rows) {
    const stem = qr.name.normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
    const file = `${stem ? `${stem}-` : ""}${qr.code}.svg`;
    zip.add(
      file,
      await qrSvg(qrContentFor(qr), {
        fg: qr.fgColor,
        bg: qr.bgColor,
        ecLevel: qr.ecLevel,
        shape: qr.shape,
        logoUrl: qr.logoUrl,
        blendImageUrl: qr.blendImageUrl,
      })
    );
    list.push([
      qr.name,
      qr.label ?? "",
      qr.isDynamic ? `${appUrl()}/${qr.code}` : "",
      qr.destination.startsWith("/") ? `${appUrl()}${qr.destination}` : qr.destination,
      file,
    ]);
  }
  zip.add("codes.csv", toCsv(list));

  return new NextResponse(new Uint8Array(zip.finish()), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="qr-codes.zip"',
      "Cache-Control": "no-store",
    },
  });
}
