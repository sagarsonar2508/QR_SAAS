"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QR_TYPES } from "@/lib/qr-types";
import { readDraft, type QrDraft } from "@/lib/qr-draft";
import TypeIcon from "./TypeIcon";

const FIRST = ["website", "page", "pdf", "feedback"];

/** What a new account sees instead of a dashboard full of zeros. */
export default function FirstCode({ name }: { name: string }) {
  const [draft, setDraft] = useState<QrDraft | null>(null);
  useEffect(() => setDraft(readDraft()), []);

  return (
    <div className="max-w-2xl">
      <h1 className="sign-type text-3xl">Hello {name}. Make your first code.</h1>
      {draft && (
        <Link
          href="/qrcodes/new?draft=1"
          className="mt-6 block border-2 border-ink bg-sign p-5 hover:bg-white"
        >
          <span className="block font-bold">Finish the code you started</span>
          <span className="text-sm">{draft.name || QR_TYPES[draft.type]?.label}</span>
        </Link>
      )}
      <ul className="mt-6 border-2 border-ink bg-white">
        {FIRST.map((key) => (
          <li key={key} className="not-first:border-t not-first:border-gray-200">
            <Link href={`/qrcodes/new?type=${key}`} className="flex items-center gap-4 p-4 hover:bg-sign">
              <TypeIcon type={key} className="h-5 w-5 shrink-0" />
              <span>
                <span className="block font-semibold">{QR_TYPES[key].label}</span>
                <span className="text-sm text-gray-600">{QR_TYPES[key].description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/qrcodes/new" className="font-semibold underline underline-offset-4">See every type</Link>
        <Link href="/restaurant/new" className="ml-6 font-semibold underline underline-offset-4">Set up a restaurant</Link>
      </p>
    </div>
  );
}
