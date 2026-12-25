"use client";

import { useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { uploadFile } from "@/lib/upload-client";

/** Shows the current file and swaps it for a new upload. */
export default function FileField({
  value,
  accept,
  onUploaded,
  onError,
}: {
  value?: string;
  accept?: string;
  onUploaded: (url: string) => void;
  onError: (message: string | null) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [replaced, setReplaced] = useState(false);

  async function pick(file: File) {
    setBusy(true);
    onError(null);
    try {
      onUploaded(await uploadFile(file));
      setReplaced(true);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="btn-soft focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-brand-500">
        {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
        {value ? "Upload a new file" : "Choose a file"}
        <input
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) pick(f);
            e.target.value = "";
          }}
        />
      </label>
      {value && (
        <a href={value} target="_blank" rel="noreferrer" className="link">
          {replaced ? "New file ready. View it" : "View the current file"}
        </a>
      )}
    </div>
  );
}
