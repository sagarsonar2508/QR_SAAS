import sharp from "sharp";
import type { QrCode } from "@/db";
import { buildStaticContent } from "./qr-types";
import { loadFile } from "./storage";
import { renderHalftoneQrSvg, renderQrSvg } from "./qr-render";

export function appUrl() {
  return process.env.APP_URL ?? "http://localhost:3003";
}

/** The string actually encoded in the QR image. Dynamic QRs encode the
 *  short redirect URL; static types (wifi/vcard) encode their content. */
export function qrContentFor(qr: QrCode): string {
  if (qr.isDynamic) return `${appUrl()}/${qr.code}`;
  return buildStaticContent(qr.type, qr.payload) ?? "";
}

/** SVG <image> hrefs must be data: URLs — neither sharp nor <img>-embedded
 *  SVGs load external resources. Uploads only: fetching an address a user typed
 *  would let them read things only this server can reach. */
async function logoToDataUrl(logoUrl: string | null | undefined): Promise<string | null> {
  if (!logoUrl) return null;
  try {
    if (logoUrl.startsWith("/files/")) {
      const file = await loadFile(logoUrl.slice("/files/".length));
      if (file?.type.startsWith("image/")) return `data:${file.type};base64,${file.data.toString("base64")}`;
    }
  } catch {
    // Fall through — a broken logo must never break QR generation.
  }
  return null;
}

type RenderOpts = {
  size?: number;
  fg?: string;
  bg?: string;
  ecLevel?: string;
  shape?: string;
  logoUrl?: string | null;
  blendImageUrl?: string | null;
};

export async function qrSvg(content: string, opts: RenderOpts = {}): Promise<string> {
  const logoDataUrl = await logoToDataUrl(opts.logoUrl);
  const imageDataUrl = await logoToDataUrl(opts.blendImageUrl);
  if (imageDataUrl) {
    return renderHalftoneQrSvg(content, {
      imageDataUrl,
      fg: opts.fg,
      bg: opts.bg,
      logoDataUrl,
      size: opts.size ?? 1024,
    });
  }
  return renderQrSvg(content, { ...opts, logoDataUrl, size: opts.size ?? 1024 });
}

export async function qrPng(content: string, opts: RenderOpts = {}): Promise<Buffer> {
  const svg = await qrSvg(content, opts);
  return sharp(Buffer.from(svg)).png().toBuffer();
}
