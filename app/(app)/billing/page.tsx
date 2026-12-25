import type { Metadata } from "next";
import { after } from "next/server";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import {
  PAID_TIERS,
  TIERS,
  availableCurrencies,
  billingConfigured,
  billingCurrency,
  checkQrQuota,
  isTier,
  offerOn,
  type Period,
  type Tier,
} from "@/lib/billing";
import { planState, stopReplaced } from "@/lib/billing/change";
import PlanCards from "@/components/billing/PlanCards";
import CancelButton from "@/components/billing/CancelButton";
import CurrencySwitcher from "@/components/billing/CurrencySwitcher";

export const metadata: Metadata = { title: "Your plan" };
export const dynamic = "force-dynamic";

const day = (d: Date | null) =>
  d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
const tierOf = (s: { tier: string }): Tier => (isTier(s.tier) ? s.tier : "free");
const periodOf = (s: { period: string }): Period => (s.period === "yearly" ? "yearly" : "monthly");

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; plan?: string; period?: string }>;
}) {
  const user = await requireUser();
  const { checkout, plan, period } = await searchParams;
  const configured = billingConfigured();
  const [quota, { current, next }, currency] = await Promise.all([
    checkQrQuota(user.id, user.plan, 0),
    planState(user.id),
    billingCurrency(),
  ]);
  // Catches a replaced plan the provider didn't let us stop at the time.
  after(() => stopReplaced(user.id));

  // An admin can give someone a plan by hand, without a subscription.
  const tier = TIERS[isTier(user.plan) ? user.plan : "free"];
  const until = day(current?.currentPeriodEnd ?? null);
  const unpaid = !!current && ["past_due", "halted", "paused"].includes(current.status);
  const status = !current
    ? null
    : next
      ? `Changes to ${TIERS[tierOf(next)].name}, paid ${periodOf(next)}${next.startsAt ? `, on ${day(next.startsAt)}` : ""}.`
      : current.status === "cancelling"
        ? `Cancelled. You keep it ${until ? `until ${until}` : "until the time you paid for ends"}.`
        : unpaid
          ? "Your last payment didn't go through."
          : `Paid ${periodOf(current)}.${until ? ` The next payment is on ${until}.` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="sign-type text-3xl">Your plan</h1>
          <p className="mt-1 text-gray-600">Change or cancel any time. Your codes keep working.</p>
        </div>
        <CurrencySwitcher currency={currency} options={availableCurrencies()} />
      </div>

      {(checkout === "complete" || checkout === "done") && (
        <p role="status" className="flex items-start gap-2.5 rounded-2xl bg-mint px-5 py-4 text-lg">
          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
          {checkout === "done"
            ? "Thank you. That's all set."
            : "Thank you. Your plan updates in a few seconds. Refresh this page if it still shows the old one."}
        </p>
      )}
      {checkout === "cancelled" && (
        <p role="status" className="rounded-2xl bg-gray-100 px-5 py-4 text-lg">You didn&apos;t pay, and nothing changed.</p>
      )}

      {!configured && (
        <p className="flex items-start gap-2.5 rounded-2xl bg-amber-50 px-5 py-4 text-amber-900">
          <AlertTriangle className="mt-1 h-5 w-5 shrink-0" />
          Payments aren&apos;t set up on this server, so nothing is charged and there are no limits. See docs/BILLING.md.
        </p>
      )}

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="text-2xl font-extrabold">{tier.name}</p>
          {status && <p className={unpaid ? "font-bold text-red-700" : "text-gray-600"}>{status}</p>}
        </div>
        <p className="text-lg">
          <strong>{quota.used.toLocaleString("en-US")}</strong> of {configured ? quota.limit.toLocaleString("en-US") : "unlimited"} codes used
        </p>
        {configured && current && (next || current.status !== "cancelling") && <CancelButton until={until} />}
      </div>

      <PlanCards
        currency={currency}
        offer={offerOn()}
        own={
          current && {
            tier: tierOf(current),
            period: periodOf(current),
            renews: current.status !== "cancelling",
            unpaid,
            paidUntil: until,
          }
        }
        next={next && { tier: tierOf(next), period: periodOf(next) }}
        used={quota.used}
        configured={configured}
        email={user.email}
        name={user.name}
        autoStart={PAID_TIERS.find((t) => t === plan) ?? null}
        autoPeriod={period === "yearly" || period === "monthly" ? period : null}
      />
    </div>
  );
}
