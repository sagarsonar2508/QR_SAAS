"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function CancelButton({ until }: { until: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/billing/cancel", { method: "POST" }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError(data?.error ?? "That didn't work. Check your internet and try again.");
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="font-bold text-gray-600 underline underline-offset-4 hover:text-red-700">
        Cancel my plan
      </button>
    );
  }
  return (
    <div className="w-full rounded-2xl bg-gray-50 p-5">
      <p>
        <strong>You won&apos;t be charged again.</strong> You keep your plan {until ? `until ${until}` : "until the time you paid for ends"}.
        After that all your codes keep working.
      </p>
      {error && <p role="alert" className="mt-3 font-bold text-red-700">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={cancel} disabled={busy} className="btn-soft">
          {busy && <Loader2 className="h-5 w-5 animate-spin" />} Yes, cancel it
        </button>
        <button type="button" onClick={() => setOpen(false)} disabled={busy} className="btn">
          Keep my plan
        </button>
      </div>
    </div>
  );
}
