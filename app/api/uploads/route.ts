import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getSessionUser } from "@/lib/auth";
import { mailConfigured } from "@/lib/mailer";
import { POLICIES, enforce } from "@/lib/rate-limit";
import { saveFile } from "@/lib/storage";

const MAX_BYTES = 10 * 1024 * 1024;

/** File type from the first bytes. The name and Content-Type come from the
 *  client, so neither decides what we store. */
function detectExtension(b: Buffer): string | null {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 4).toString("latin1") === "GIF8") return "gif";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}

/** Stores a menu, image or logo and returns the /files/ path it is served from. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const limited = enforce(req, "upload", POLICIES.upload, user.id);
  if (limited) return limited;

  // Same gate as creating a code: files are public, so an unconfirmed account
  // must not be able to host them on our domain.
  if (!user.emailVerifiedAt && mailConfigured()) {
    return NextResponse.json(
      { error: "Confirm your email address before uploading files.", needsVerification: true },
      { status: 403 }
    );
  }

  const tooLarge = () =>
    NextResponse.json({ error: "That file is larger than 10 MB." }, { status: 413 });
  // Checked before the body is read into memory; the margin is form overhead.
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 4096) return tooLarge();

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return tooLarge();

  const data = Buffer.from(await file.arrayBuffer());
  const ext = detectExtension(data);
  if (!ext) {
    return NextResponse.json(
      { error: "Please upload a PDF, PNG, JPG, WebP or GIF file." },
      { status: 415 }
    );
  }

  const name = `${nanoid(21)}.${ext}`;
  try {
    await saveFile(name, data);
  } catch (e) {
    console.error("[uploads]", (e as Error).message);
    return NextResponse.json({ error: "We couldn't save that file. Please try again in a minute." }, { status: 503 });
  }
  return NextResponse.json({ url: `/files/${name}` });
}
