"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud } from "lucide-react";
import { parseTable } from "@/lib/csv";
import { toUrl } from "@/lib/qr-types";

type Row = { name: string; url: string; label: string };

/** Finds the link in each row, so the column order doesn't matter much. */
function toRows(text: string): { rows: Row[]; bad: { line: number; text: string }[] } {
  const rows: Row[] = [];
  const bad: { line: number; text: string }[] = [];
  parseTable(text).forEach((cells, i) => {
    const at = cells.findIndex((c) => toUrl(c));
    if (at === -1) {
      if (i > 0) bad.push({ line: i + 1, text: cells.join(", ").slice(0, 60) }); // Row 1 may be headings.
      return;
    }
    const rest = cells.filter((_, j) => j !== at);
    rows.push({ url: toUrl(cells[at])!, name: rest[0] ?? "", label: rest[1] ?? "" });
  });
  return { rows, bad };
}

export default function BulkCreate({ left }: { left: number }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { rows, bad } = useMemo(() => toRows(text), [text]);
  const over = rows.length > left;

  async function create() {
    setBusy(true);
    setError(null);
    const group = label.trim();
    const res = await fetch("/api/qrcodes/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: rows.map((r) => ({ ...r, label: r.label || group })) }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      setError(data?.error ?? "That didn't work. Try again.");
      setBusy(false);
      return;
    }
    router.push(group ? `/qrcodes?label=${encodeURIComponent(group)}` : "/qrcodes");
    router.refresh();
  }

  return (
    <div className="max-w-3xl">
      <h1 className="sign-type text-3xl">Make many codes</h1>
      <p className="mt-2 text-gray-700">
        Copy two columns from your spreadsheet, a name and a link, and paste them here. You get one editable code per row.
      </p>

      <label htmlFor="bulk" className="mt-6 block font-semibold">
        Names and links
      </label>
      <textarea
        id="bulk"
        rows={9}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"Room 101, myhotel.com/rooms/101\nRoom 102, myhotel.com/rooms/102"}
        className="mt-1 w-full border-2 border-ink bg-white p-3 font-mono text-sm"
      />
      <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold underline underline-offset-4 focus-within:ring-2 focus-within:ring-ink">
        <UploadCloud className="h-4 w-4" /> Or open a CSV file
        <input
          type="file"
          accept=".csv,.tsv,.txt,text/csv"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) setText(await f.text());
          }}
        />
      </label>

      <label htmlFor="group" className="mt-6 block font-semibold">
        Label for this group (optional)
      </label>
      <input
        id="group"
        value={label}
        maxLength={40}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="e.g. a client, a branch or a print job"
        className="mt-1 w-full max-w-sm border-2 border-ink bg-white px-3 py-2"
      />

      {bad.length > 0 && (
        <div role="status" className="mt-6 border-2 border-red-700 bg-white p-4 text-sm">
          <p className="font-semibold">
            {bad.length === 1 ? "1 row has" : `${bad.length} rows have`} no working link and will be left out:
          </p>
          <ul className="mt-1 list-disc pl-5">
            {bad.slice(0, 5).map((b) => (
              <li key={b.line}>Row {b.line}: {b.text}</li>
            ))}
          </ul>
        </div>
      )}

      {rows.length > 0 && (
        <table className="mt-6 w-full table-fixed border-2 border-ink bg-white text-left text-sm">
          <caption className="mb-2 text-left font-semibold">
            {rows.length} {rows.length === 1 ? "code" : "codes"} ready{rows.length > 5 ? ", first 5 shown" : ""}
          </caption>
          <tbody>
            {rows.slice(0, 5).map((r, i) => (
              <tr key={i} className="not-first:border-t not-first:border-gray-200">
                <td className="truncate px-3 py-2 font-semibold">{r.name || new URL(r.url).hostname}</td>
                <td className="truncate px-3 py-2 text-gray-600">{r.url}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {error && <p role="alert" className="mt-4 font-semibold text-red-700">{error}</p>}
      {over && (
        <p className="mt-4">
          Your plan has room for {left} more. <Link href="/billing" className="font-semibold underline underline-offset-4">See bigger plans</Link>
        </p>
      )}
      <button
        type="button"
        onClick={create}
        disabled={!rows.length || over || busy}
        className="mt-6 inline-flex items-center gap-2 bg-ink px-6 py-3 font-semibold text-white hover:bg-black disabled:opacity-40"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {rows.length ? `Make ${rows.length} ${rows.length === 1 ? "code" : "codes"}` : "Make the codes"}
      </button>
    </div>
  );
}
