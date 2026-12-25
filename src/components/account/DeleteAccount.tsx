"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function DeleteAccount({ codes, paying }: { codes: number; paying: boolean }) {
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: word }),
    }).catch(() => null);
    if (res?.ok) {
      // A full page load, so nothing of the old account stays on screen.
      window.location.assign("/");
      return;
    }
    const data = await res?.json().catch(() => null);
    setError(data?.error ?? "That didn't work. Check your internet and try again.");
    setBusy(false);
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="font-bold text-red-700 underline underline-offset-4">
        Delete my account
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6">
      <h2 className="text-xl font-extrabold">Delete your account?</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5">
        {codes > 0 && (
          <li>
            <strong>{codes === 1 ? "Your code stops working" : `Your ${codes} codes stop working`}</strong>, also
            the printed ones.
          </li>
        )}
        <li>Your files, scan numbers and feedback are deleted.</li>
        {paying && <li>Your plan ends today and you won&apos;t be charged again.</li>}
        <li>We can&apos;t undo this.</li>
      </ul>
      <label className="mt-5 block">
        <span className="mb-1.5 block font-bold">Type DELETE to confirm</span>
        <input
          className="field max-w-xs"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          autoFocus
        />
      </label>
      {error && (
        <p role="alert" className="mt-3 font-bold text-red-700">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          disabled={busy || word.trim().toUpperCase() !== "DELETE"}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-red-700 px-5 font-bold text-white hover:bg-red-800 disabled:opacity-45"
        >
          {busy && <Loader2 className="h-5 w-5 animate-spin" />} Delete for good
        </button>
        <button type="button" className="btn-soft" onClick={() => setOpen(false)} disabled={busy}>
          Keep my account
        </button>
      </div>
    </form>
  );
}
