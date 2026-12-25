"use client";

import { useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadFile } from "@/lib/upload-client";

export type Picture = { url: string; dataUrl: string };

const asDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read that picture."));
    reader.readAsDataURL(file);
  });

/** Uploads a picture and keeps a copy inline, because a code drawn as SVG can't
 *  load outside files. */
export default function PictureField({
  title,
  text,
  value,
  onChange,
  onError,
}: {
  title: string;
  text: string;
  value: Picture | null;
  onChange: (p: Picture | null) => void;
  onError: (message: string | null) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function pick(file: File) {
    setBusy(true);
    onError(null);
    try {
      const url = await uploadFile(file);
      onChange({ url, dataUrl: await asDataUrl(file) });
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (value) {
    return (
      <div className="flex items-center gap-4 rounded-2xl bg-gray-50 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value.dataUrl} alt="" className="h-12 w-12 rounded-xl bg-white object-contain" />
        <span className="flex-1 font-bold">{title} added</span>
        <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 rounded-full px-3 py-2 font-bold text-red-700 hover:bg-red-50">
          <X className="h-5 w-5" /> Remove
        </button>
      </div>
    );
  }
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-gray-300 p-4 focus-within:border-brand-500 hover:border-brand-400">
      {busy ? <Loader2 className="h-6 w-6 animate-spin text-brand-600" /> : <ImagePlus className="h-6 w-6 text-brand-600" />}
      <span>
        <span className="block font-bold">{title}</span>
        <span className="text-gray-600">{text}</span>
      </span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) pick(f);
        }}
      />
    </label>
  );
}
