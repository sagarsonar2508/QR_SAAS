"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import FileField from "@/components/qr/FileField";
import { DOC_FILES } from "@/lib/sets";

/** Swaps the document behind every code of a set in one go. */
export default function FileUpdate({ setId, doc, isFile, url }: { setId: string; doc: string; isFile: boolean; url: string }) {
  const router = useRouter();
  const [value, setValue] = useState(url);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(next: string) {
    setSaving(true);
    setSaved(false);
    setError(null);
    const res = await fetch(`/api/suites/${setId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuUrl: next }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setSaving(false);
    if (!res?.ok) return setError(data?.error ?? "That didn't work. Try again.");
    setValue(data.url ?? next);
    setSaved(true);
    router.refresh();
  }

  return (
    <div className="card p-5 sm:p-6">
      <h2 className="text-xl font-bold">Change your {doc}</h2>
      <p className="mb-4 mt-1 text-gray-600">Every code shows the new one from the next scan. No reprinting.</p>
      {isFile ? (
        <FileField value={value} accept={DOC_FILES} onUploaded={save} onError={setError} />
      ) : (
        <form
          className="flex flex-wrap gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            save(value);
          }}
        >
          <input required aria-label={`Link to your ${doc}`} value={value} onChange={(e) => setValue(e.target.value)} className="field min-w-56 flex-1" />
          <button className="btn">Save</button>
        </form>
      )}
      <p className="mt-3 font-bold empty:hidden" aria-live="polite">
        {saving && <Loader2 className="h-5 w-5 animate-spin" />}
        {saved && <span className="text-brand-700">Done. Every code is up to date.</span>}
        {error && <span className="text-red-700">{error}</span>}
      </p>
    </div>
  );
}
