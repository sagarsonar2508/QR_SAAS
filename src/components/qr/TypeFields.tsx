"use client";

import { useId } from "react";
import { QR_TYPES, type FieldDef } from "@/lib/qr-types";
import FileField from "./FileField";

type Payload = Record<string, string>;

/** The questions for one type of code. Rarely needed ones are tucked away. */
export default function TypeFields({
  type,
  payload,
  onChange,
  onError,
  hint,
  menuFiles = false,
}: {
  type: string;
  payload: Payload;
  onChange: (key: string, value: string) => void;
  onError: (message: string | null) => void;
  /** Replaces the hint of the first field. */
  hint?: string;
  /** Take a PDF or a photo, whichever they have. */
  menuFiles?: boolean;
}) {
  const id = useId();
  const fields = QR_TYPES[type]?.fields ?? [];
  const more = fields.filter((f) => f.more);

  function input(f: FieldDef) {
    const shared = {
      id: `${id}-${f.key}`,
      value: payload[f.key] ?? "",
      placeholder: f.placeholder,
      className: "field",
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(f.key, e.target.value),
    };
    if (f.input === "file") {
      return (
        <FileField
          value={payload[f.key]}
          accept={menuFiles ? "application/pdf,image/png,image/jpeg,image/webp" : f.accept}
          onUploaded={(url) => onChange(f.key, url)}
          onError={onError}
        />
      );
    }
    if (f.input === "textarea") return <textarea {...shared} rows={3} />;
    if (f.input === "select") {
      return (
        <select {...shared} value={payload[f.key] ?? f.options?.[0]?.value}>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    }
    return <input {...shared} type={f.input} />;
  }

  const row = (f: FieldDef, i: number) => {
    const help = (i === 0 && hint) || f.hint;
    return (
      <div key={f.key}>
        <label htmlFor={f.input === "file" ? undefined : `${id}-${f.key}`} className="mb-1.5 block font-bold">
          {menuFiles && f.input === "file" ? "Your menu, price list or poster" : f.label}
        </label>
        {input(f)}
        {help && <p className="mt-1.5 text-sm text-gray-600">{help}</p>}
      </div>
    );
  };

  return (
    <>
      {fields.filter((f) => !f.more).map(row)}
      {more.length > 0 && (
        <details open={more.some((f) => payload[f.key]) || undefined} className="rounded-2xl bg-gray-50 p-4 sm:p-5">
          <summary className="cursor-pointer font-bold text-brand-700">Add more buttons (optional)</summary>
          <div className="mt-5 space-y-5">{more.map((f) => row(f, -1))}</div>
        </details>
      )}
    </>
  );
}
