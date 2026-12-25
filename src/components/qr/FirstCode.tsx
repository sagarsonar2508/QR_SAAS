"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GOALS } from "@/lib/goals";
import { QR_TYPES } from "@/lib/qr-types";
import { readDraft, type QrDraft } from "@/lib/qr-draft";
import { typeLook } from "@/components/site/looks";
import Tile from "@/components/site/Tile";

const FIRST = ["website", "pdf", "page", "review"];

/** What a new account sees instead of a dashboard full of zeros. */
export default function FirstCode({ name }: { name: string }) {
  const [draft, setDraft] = useState<QrDraft | null>(null);
  useEffect(() => setDraft(readDraft()), []);

  return (
    <div className="max-w-3xl">
      <h1 className="sign-type text-3xl">Hello {name}. Let&apos;s make your first code.</h1>
      {draft && (
        <Link href="/qrcodes/new?draft=1" className="card mt-6 flex items-center gap-4 p-5 ring-2 ring-brand-500">
          <Tile {...typeLook(draft.type)} />
          <span className="flex-1">
            <span className="block text-lg font-bold">Finish the code you started</span>
            <span className="text-gray-600">{draft.name || QR_TYPES[draft.type]?.label}</span>
          </span>
          <ArrowRight className="h-6 w-6 text-brand-600" />
        </Link>
      )}
      <h2 className="mb-3 mt-8 text-xl font-bold">What should it do?</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {FIRST.map((key) => (
          <li key={key}>
            <Link href={`/qrcodes/new?type=${key}`} className="card flex h-full items-center gap-4 p-4 sm:p-5">
              <Tile {...typeLook(key)} />
              <span>
                <span className="block text-lg font-bold leading-snug">{GOALS[key].goal}</span>
                <span className="text-gray-600">{GOALS[key].line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        <Link href="/qrcodes/new" className="link">See everything a code can do</Link>
        <Link href="/sets/new" className="link">Set up my whole business</Link>
      </p>
    </div>
  );
}
