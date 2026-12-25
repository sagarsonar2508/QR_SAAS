"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { TIERS, yearlySaving, type Currency, type Period, type Tier } from "@/lib/billing/tiers";
import { planCtaHref } from "@/lib/next-path";
import { OfferNote, PeriodPicker, Price } from "./Price";

export default function PriceTable({ currency, signedIn, offer }: { currency: Currency; signedIn: boolean; offer: boolean }) {
  const [period, setPeriod] = useState<Period>("yearly");

  return (
    <div>
      {offer && <OfferNote />}
      <PeriodPicker period={period} onChange={setPeriod} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(TIERS) as Tier[]).map((key) => {
          const t = TIERS[key];
          const free = key === "free";
          return (
            <div key={key} className={`card flex flex-col p-6 ${key === "starter" ? "ring-2 ring-brand-500" : ""}`}>
              <h3 className="text-xl font-bold">{t.name}</h3>
              <p className="text-gray-600 lg:min-h-13">{t.tagline}</p>
              <div className="mt-4 flex flex-1 flex-col lg:flex-none lg:min-h-20 lg:justify-end">
                <p><Price tier={key} currency={currency} period={period} offer={offer} /></p>
              </div>
              <p className="min-h-6 text-sm text-brand-700">
                {free
                  ? "No card needed"
                  : period === "yearly"
                    ? `${yearlySaving(key, currency, offer)}% less than paying monthly`
                    : "Cancel any time"}
              </p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-500" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={planCtaHref(key, signedIn, period)} className={`mt-6 ${key === "starter" ? "btn" : "btn-soft"}`}>
                {free ? "Start free" : `Get ${t.name}`}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
