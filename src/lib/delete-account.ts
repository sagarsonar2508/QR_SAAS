import { and, eq, notInArray, or, sql } from "drizzle-orm";
import { db, qrCodes, subscriptions, suites, users, type User } from "@/db";
import { getProvider, isProviderId } from "@/lib/billing";
import { deleteFile } from "@/lib/storage";

/** Nothing more will be charged on these. */
const FINISHED = ["cancelling", "cancelled", "expired", "completed"];

export class CancelFailed extends Error {}

/** Payments first: if a live subscription can't be stopped, nothing is deleted,
 *  or we would go on charging someone who has no account to cancel from. */
async function stopPayments(userId: string) {
  const live = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), notInArray(subscriptions.status, FINISHED)));

  for (const sub of live) {
    try {
      if (!isProviderId(sub.provider)) throw new Error(`Unknown provider ${sub.provider}`);
      await getProvider(sub.provider).cancelSubscription(sub.providerSubscriptionId, { now: true });
      await db
        .update(subscriptions)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(eq(subscriptions.id, sub.id));
    } catch (e) {
      console.error("[account] cancel failed", sub.providerSubscriptionId, (e as Error).message);
      // "created" is a checkout that was never paid, so there is nothing to stop.
      if (sub.status !== "created") throw new CancelFailed();
    }
  }
}

async function filesOf(userId: string): Promise<string[]> {
  const [codes, sets] = await Promise.all([
    db
      .select({
        payload: qrCodes.payload,
        destination: qrCodes.destination,
        logo: qrCodes.logoUrl,
        blend: qrCodes.blendImageUrl,
      })
      .from(qrCodes)
      .where(eq(qrCodes.userId, userId)),
    db.select({ settings: suites.settings }).from(suites).where(eq(suites.userId, userId)),
  ]);
  const found = JSON.stringify([codes, sets]).matchAll(/"\/files\/([\w-]+\.\w+)"/g);
  return [...new Set([...found].map((m) => m[1]))];
}

/** Anyone can paste someone else's /files/ address into their own code, so a
 *  file that another account still uses is left alone. */
async function stillUsed(name: string): Promise<boolean> {
  const has = (column: unknown) => sql`position(${name} in coalesce(${column}::text, '')) > 0`;
  const [code] = await db
    .select({ id: qrCodes.id })
    .from(qrCodes)
    .where(
      or(has(qrCodes.payload), has(qrCodes.destination), has(qrCodes.logoUrl), has(qrCodes.blendImageUrl))
    )
    .limit(1);
  if (code) return true;
  const [set] = await db.select({ id: suites.id }).from(suites).where(has(suites.settings)).limit(1);
  return !!set;
}

/** Deletes the account for good. Codes, sets, scans, feedback, sessions and
 *  billing rows go with it (they cascade in the database). */
export async function deleteAccount(user: User) {
  await stopPayments(user.id);
  const files = await filesOf(user.id);
  await db.delete(users).where(eq(users.id, user.id));

  for (const name of files) {
    try {
      if (!(await stillUsed(name))) await deleteFile(name);
    } catch (e) {
      // The account is gone either way. The log line says what to remove by hand.
      console.error("[account] file not deleted", name, (e as Error).message);
    }
  }
}
