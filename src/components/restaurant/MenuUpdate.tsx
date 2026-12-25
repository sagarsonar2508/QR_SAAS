"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import FileField from "@/components/qr/FileField";

/** Replaces the menu behind every table code in one go. */
export default function MenuUpdate({ suiteId, kind, url }: { suiteId: string; kind: string; url: string }) {
  const router = useRouter();
  const [value, setValue] = useState(url);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(next: string) {
    setSaving(true);
    setSaved(false);
    setError(null);
    const res = await fetch(`/api/suites/${suiteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuUrl: next }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setError(data.error ?? "Could not update the menu.");
    setValue(next);
    setSaved(true);
    router.refresh();
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-sm font-semibold text-gray-900">Change the menu</h2>
      <p className="text-sm text-gray-500 mt-0.5 mb-3">
        Every table code shows the new menu from the next scan. No reprinting.
      </p>
      {kind === "pdf" ? (
        <FileField value={value} accept="application/pdf" onUploaded={save} onError={setError} />
      ) : (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save(value);
          }}
        >
          <input
            type="url"
            required
            aria-label="Menu link"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 min-w-56 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <button className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-medium">
            Save
          </button>
        </form>
      )}
      <p className="text-sm mt-2" aria-live="polite">
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saved && <span className="text-emerald-700">Menu updated on every table.</span>}
        {error && <span className="text-red-700">{error}</span>}
      </p>
    </div>
  );
}
