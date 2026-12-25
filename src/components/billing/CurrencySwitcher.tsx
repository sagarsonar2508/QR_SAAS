"use client";

import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import type { Currency } from "@/lib/billing/tiers";

const YEAR_SECONDS = 365 * 24 * 60 * 60;

export default function CurrencySwitcher({
  currency,
  options,
}: {
  currency: Currency;
  options: Currency[];
}) {
  const router = useRouter();
  if (options.length < 2) return null;

  return (
    <label className="inline-flex items-center gap-1.5 text-gray-600">
      <Globe className="w-3.5 h-3.5" />
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(e) => {
          document.cookie = `currency=${e.target.value}; path=/; max-age=${YEAR_SECONDS}; samesite=lax`;
          router.refresh();
        }}
        className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold text-gray-700"
      >
        {options.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </label>
  );
}
