import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { db, subscriptions } from "@/db";
import { getProvider, isProviderId } from ".";
import { recomputeUserPlan } from "./apply";
import { TIER_RANK, isTier, type Period, type Tier } from "./tiers";

/* Changing plan means buying a new subscription and stopping the old one.
 * Neither provider can simply edit one: Razorpay refuses when it is paid by UPI,
 * and PayPal needs a new approval.
 *
 *   A bigger plan starts and is paid today, and the old one stops today.
 *   Anything else starts when the time already paid for runs out, so nobody
 *   pays twice for the same days. */

type Sub = typeof subscriptions.$inferSelect;

/** Statuses the provider may still charge for. */
const CHARGING = ["active", "trialing", "past_due", "paused", "halted"];
const PAID = ["active", "trialing"];

const isLater = (s: Pick<Sub, "startsAt">) => !!s.startsAt && s.startsAt.getTime() > Date.now();

async function subsOf(userId: string): Promise<Sub[]> {
  return db
    .select()
    .from(subscriptions)
    // "created" is a checkout nobody finished.
    .where(and(eq(subscriptions.userId, userId), ne(subscriptions.status, "created")))
    .orderBy(desc(subscriptions.createdAt));
}

export type PlanState = {
  /** What they are on now, or null on the free plan. */
  current: Sub | null;
  /** Bought already, starts when `current` runs out. */
  next: Sub | null;
};

export async function planState(userId: string): Promise<PlanState> {
  const subs = await subsOf(userId);
  const ended = (s: Sub) =>
    s.status === "cancelling" && !!s.currentPeriodEnd && s.currentPeriodEnd.getTime() <= Date.now();
  const running = subs
    .filter((s) => [...CHARGING, "cancelling"].includes(s.status) && !isLater(s) && !ended(s))
    .sort((a, b) => rank(b.tier) - rank(a.tier));
  return {
    current: running[0] ?? null,
    next: subs.find((s) => PAID.includes(s.status) && isLater(s)) ?? null,
  };
}

const rank = (tier: string) => (isTier(tier) ? TIER_RANK[tier] : 0);

async function paidUntil(sub: Sub): Promise<Date | null> {
  if (isProviderId(sub.provider)) {
    const live = await getProvider(sub.provider)
      .paidUntil(sub.providerSubscriptionId)
      .catch((e: Error) => {
        console.error("[billing] could not read period end", sub.providerSubscriptionId, e.message);
        return null;
      });
    if (live) return live;
  }
  return sub.currentPeriodEnd;
}

/** When a newly chosen plan should start, or why it can't be bought. */
export async function startFor(
  userId: string,
  tier: Exclude<Tier, "free">,
  period: Period
): Promise<{ error: string } | { startsAt?: Date }> {
  const { current, next } = await planState(userId);
  const same = (s: Sub | null) => s?.tier === tier && s.period === period;
  if (next ? same(next) : same(current) && current?.status !== "cancelling") {
    return { error: next ? "This plan is already set to start." : "You are already on this plan." };
  }
  if (!current || TIER_RANK[tier] > rank(current.tier)) return {};
  // Not paid for at the moment, so there is nothing to wait for.
  if (!["active", "trialing", "cancelling"].includes(current.status)) return {};
  const until = await paidUntil(current);
  return until && until.getTime() > Date.now() + 3_600_000 ? { startsAt: until } : {};
}

/** Stops every subscription the newest paid one replaces. Safe to repeat: the
 *  webhook, the browser and the Plan page all call it, so if the provider is
 *  down once, the next call finishes the job. */
export async function stopReplaced(userId: string): Promise<void> {
  const subs = await subsOf(userId);
  const newest = subs.findIndex((s) => PAID.includes(s.status));
  if (newest === -1) return;
  const keep = subs[newest];
  for (const old of subs.slice(newest + 1).filter((s) => CHARGING.includes(s.status))) {
    // The old plan keeps running until the new one takes over.
    await stop(old, { atEnd: isLater(keep) && !isLater(old), end: keep.startsAt }).catch(async (e: Error) => {
      const [now] = await db.select().from(subscriptions).where(eq(subscriptions.id, old.id));
      // Another call may have stopped it a moment ago.
      if (now && CHARGING.includes(now.status)) {
        console.error("[billing] REPLACED PLAN STILL CHARGING", old.provider, old.providerSubscriptionId, e.message);
      }
    });
  }
  await recomputeUserPlan(userId);
}

/** Stops all future charges. They keep what they have paid for. */
export async function cancelAll(userId: string): Promise<number> {
  const live = (await subsOf(userId)).filter((s) => CHARGING.includes(s.status));
  for (const sub of live) {
    const atEnd = PAID.includes(sub.status) && !isLater(sub);
    await stop(sub, { atEnd, end: atEnd ? await paidUntil(sub) : null });
  }
  if (live.length) await recomputeUserPlan(userId);
  return live.length;
}

async function stop(sub: Sub, { atEnd, end }: { atEnd: boolean; end: Date | null }) {
  if (!isProviderId(sub.provider)) throw new Error(`Unknown provider ${sub.provider}`);
  await getProvider(sub.provider).cancelSubscription(sub.providerSubscriptionId, { now: !atEnd });
  await db
    .update(subscriptions)
    .set({
      status: atEnd ? "cancelling" : "cancelled",
      ...(atEnd && end ? { currentPeriodEnd: end } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(subscriptions.id, sub.id), inArray(subscriptions.status, CHARGING)));
}
