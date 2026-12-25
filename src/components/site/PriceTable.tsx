"use client";

import { useState } from "react";
import Link from "next/link";
import { TIERS, formatMoney, yearlySaving, type Currency, type Period, type Tier } from "@/lib/billing/tiers";
import { planCtaHref } from "@/lib/next-path";

export default function PriceTable({ currency, signedIn }: { currency: Currency; signedIn: boolean }) {
  const [period, setPeriod] = useState<Period>("yearly");
  const tiers = Object.keys(TIERS) as Tier[];

  return (
    <div>
      <div role="group" aria-label="Billing" className="mb-6 inline-flex border-2 border-ink">
        {(["yearly", "monthly"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === period}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 text-sm font-semibold ${p === period ? "bg-ink text-white" : "bg-white hover:bg-sign"}`}
          >
            {p === "yearly" ? "Pay yearly" : "Pay monthly"}
          </button>
        ))}
      </div>

      <div className="grid border-2 border-ink bg-white sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((key) => {
          const t = TIERS[key];
          const price = t.prices[currency];
          const free = key === "free";
          return (
            <div
              key={key}
              className={`flex flex-col border-ink p-5 not-first:border-t-2 sm:even:border-l-2 sm:[&:nth-child(2)]:border-t-0 lg:border-t-0! lg:not-first:border-l-2 ${
                key === "starter" ? "bg-sign" : ""
              }`}
            >
              <h3 className="sign-type text-xl">{t.name}</h3>
              <p className="mt-1 text-sm">{t.tagline}</p>
              <p className="mt-4">
                <span className="sign-type text-4xl">{formatMoney(price[period], currency)}</span>
                {!free && <span className="text-sm"> a {period === "yearly" ? "year" : "month"}</span>}
              </p>
              <p className="min-h-5 text-sm">
                {free
                  ? "No card needed"
                  : period === "yearly"
                    ? `${yearlySaving(key, currency)}% less than paying monthly`
                    : "Cancel any time"}
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="border-t border-current/20 pt-2">{f}</li>
                ))}
              </ul>
              <Link
                href={planCtaHref(key, signedIn, period)}
                className={`mt-6 block border-2 border-ink px-4 py-2.5 text-center font-semibold ${
                  key === "starter" ? "bg-ink text-white hover:bg-black" : "bg-white hover:bg-sign"
                }`}
              >
                {free ? "Start free" : `Get ${t.name}`}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
