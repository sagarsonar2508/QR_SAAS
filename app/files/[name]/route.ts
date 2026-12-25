import { NextResponse } from "next/server";
import { loadFile } from "@/lib/storage";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  let file;
  try {
    file = await loadFile(name);
  } catch (e) {
    console.error("[files]", name, (e as Error).message);
    return new NextResponse("Please try again in a moment", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  if (!file) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      // A new upload always gets a new name, so Cloudflare can keep a copy and
      // most scans never reach this server or the bucket.
      "Cache-Control": "public, max-age=86400",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
