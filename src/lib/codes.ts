import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db, qrCodes } from "@/db";
import { newShortCode, RESERVED_CODES } from "./shortcode";
import { QR_TYPES, buildDestination } from "./qr-types";
import type { RedirectRules } from "./redirect-rules";

export const MAX_LABEL = 40;

export const cleanLabel = (v: unknown) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, MAX_LABEL) : null;

export function freshCode(): string {
  let code = newShortCode();
  while (RESERVED_CODES.has(code)) code = newShortCode();
  return code;
}

/** Types whose scans land on a page we host, and that page's address. */
const HOSTED: Record<string, string> = { feedback: "/f/", page: "/p/" };

export function destinationFor(type: string, code: string, payload: Record<string, string>): string {
  if (QR_TYPES[type].isStatic) return "";
  return HOSTED[type] ? `${HOSTED[type]}${code}` : (buildDestination(type, payload) ?? "");
}

/** App codes pick a store by phone. That is a device rule, written for them. */
export function appRules(payload: Record<string, string>): RedirectRules {
  const device: RedirectRules["device"] = {};
  if (payload.ios) device.ios = payload.ios;
  if (payload.android) device.android = payload.android;
  return { device };
}

/** One person's codes, optionally narrowed by label, id or a search word. */
export function codesWhere(userId: string, f: { label?: string | null; id?: string | null; q?: string | null }): SQL {
  const like = f.q ? `%${f.q.replace(/[\\%_]/g, "\\$&")}%` : null;
  return and(
    eq(qrCodes.userId, userId),
    f.label ? eq(qrCodes.label, f.label) : undefined,
    f.id ? eq(qrCodes.id, f.id) : undefined,
    like ? or(ilike(qrCodes.name, like), ilike(qrCodes.code, like), ilike(qrCodes.destination, like)) : undefined
  )!;
}

export async function labelsOf(userId: string) {
  const rows = await db
    .select({ label: qrCodes.label, n: count() })
    .from(qrCodes)
    .where(eq(qrCodes.userId, userId))
    .groupBy(qrCodes.label)
    .orderBy(desc(count()));
  return rows.filter((r): r is { label: string; n: number } => Boolean(r.label));
}

export const isId = (v: string | null | undefined): v is string => Boolean(v && /^[0-9a-f-]{36}$/.test(v));
