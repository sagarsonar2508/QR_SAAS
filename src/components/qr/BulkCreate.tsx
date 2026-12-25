"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Loader2, UploadCloud } from "lucide-react";
import { MAX_BULK, toBulkRows } from "@/lib/bulk";
import { parseTable } from "@/lib/csv";

const n = (x: number) => x.toLocaleString("en-US");
const codes = (x: number) => `${n(x)} ${x === 1 ? "code" : "codes"}`;

async function readTable(file: File): Promise<string[][]> {
  if (/\.xls$/i.test(file.name)) {
    throw new Error("This is an old kind of Excel file. In Excel choose Save as, pick .xlsx, and add it again.");
  }
  if (/\.(xlsx|xlsm)$/i.test(file.name)) {
    const { readSheet } = await import("read-excel-file/universal-single-thread");
    const rows = await readSheet(file);
    return rows.map((r) =>
      r.map((c) => (c instanceof Date ? c.toLocaleDateString("en-GB", { timeZone: "UTC" }) : String(c ?? "").trim()))
    );
  }
  const bytes = await file.arrayBuffer();
  try {
    return parseTable(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    // Excel on Windows saves plain CSV in its own older alphabet.
    return parseTable(new TextDecoder("windows-1252").decode(bytes));
  }
}

export default function BulkCreate({ left }: { left: number }) {
  const router = useRouter();
  const [table, setTable] = useState<string[][]>([]);
  const [file, setFile] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { rows, bad, examples } = useMemo(() => toBulkRows(table), [table]);
  const tooMany = rows.length > MAX_BULK;
  const over = rows.length > left;

  async function open(f: File) {
    setError(null);
    setText("");
    setFile(null);
    setTable([]);
    try {
      const t = await readTable(f);
      if (!t.length) throw new Error("This file is empty.");
      setTable(t);
      setFile(f.name);
    } catch (e) {
      const m = (e as Error).message;
      setError(/^This /.test(m) ? m : "We couldn't read this file. Use our Excel or CSV file and try again.");
    }
  }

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
    const groups = new Set(rows.map((r) => r.label || group));
    const only = groups.size === 1 ? [...groups][0] : "";
    router.push(only ? `/qrcodes?label=${encodeURIComponent(only)}` : "/qrcodes");
    router.refresh();
  }

  return (
    <div className="card max-w-3xl p-5 sm:p-8">
      <h1 className="sign-type text-3xl">Create from Excel</h1>
      <p className="mt-2 text-lg text-gray-700">One row makes one code. Up to {n(MAX_BULK)} at a time.</p>

      <h2 className="mt-7 text-xl font-bold">1. Get our file and fill it in</h2>
      <p className="mt-1 text-gray-600">It has three columns: Name, Link and Group. Group can stay empty.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <a href="/qrveda-codes.xlsx" download className="btn-soft">
          <Download aria-hidden="true" className="h-5 w-5" /> Excel file
        </a>
        <a href="/qrveda-codes.csv" download className="btn-soft">
          <Download aria-hidden="true" className="h-5 w-5" /> CSV file
        </a>
      </div>

      <h2 className="mt-8 text-xl font-bold">2. Add it here</h2>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files[0];
          if (f) open(f);
        }}
        className="mt-3 flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-7 text-center hover:bg-mint focus-within:outline-3 focus-within:outline-brand-500"
      >
        <UploadCloud aria-hidden="true" className="h-8 w-8 text-brand-600" />
        <span className="max-w-full truncate text-lg font-bold">{file ?? "Choose your file"}</span>
        <span className="text-gray-600">{file ? "Choose another file" : "Excel or CSV"}</span>
        <input
          type="file"
          accept=".xlsx,.xlsm,.xls,.csv,.tsv,.txt,text/csv"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) open(f);
          }}
        />
      </label>

      <details className="mt-4">
        <summary className="link w-fit cursor-pointer">Or copy and paste the rows</summary>
        <label htmlFor="bulk" className="mt-3 block font-bold">
          Names and links
        </label>
        <textarea
          id="bulk"
          rows={7}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFile(null);
            setTable(parseTable(e.target.value));
          }}
          placeholder={"Room 101, myhotel.com/rooms/101\nRoom 102, myhotel.com/rooms/102"}
          className="field mt-1.5"
        />
      </details>

      {examples > 0 && !rows.length && !bad.length && (
        <p role="status" className="mt-6 rounded-2xl bg-mint p-5">
          This file only has our example rows. Put your own names and links in it, save it, and add it again.
        </p>
      )}

      {bad.length > 0 && (
        <div role="status" className="mt-6 rounded-2xl bg-red-50 p-5 text-red-900">
          <p className="font-bold">
            {bad.length === 1 ? "1 row has" : `${n(bad.length)} rows have`} no working link and will be left out:
          </p>
          <ul className="mt-1 list-disc pl-5">
            {bad.slice(0, 5).map((b) => (
              <li key={b.line} className="break-words">Row {b.line}: {b.text}</li>
            ))}
          </ul>
          {bad.length > 5 && <p className="mt-1">And {n(bad.length - 5)} more.</p>}
        </div>
      )}

      {rows.length > 0 && (
        <>
          <table className="mt-6 w-full table-fixed rounded-2xl bg-gray-50 text-left">
            <caption className="mb-2 text-left text-xl font-bold">
              {codes(rows.length)} ready{rows.length > 5 ? ", first 5 shown" : ""}
            </caption>
            <tbody>
              {rows.slice(0, 5).map((r, i) => (
                <tr key={i} className="not-first:border-t not-first:border-gray-200">
                  <td className="truncate px-5 py-3 font-bold">{r.name || new URL(r.url).hostname}</td>
                  <td className="truncate px-5 py-3 text-gray-600">{r.url}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.some((r) => !r.label) && (
            <>
              <label htmlFor="group" className="mt-6 block font-bold">
                Group name (optional)
              </label>
              <input
                id="group"
                value={label}
                maxLength={40}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. a client, a branch or a print job"
                className="field mt-1.5 max-w-sm"
              />
            </>
          )}
        </>
      )}

      {error && <p role="alert" className="mt-4 font-bold text-red-700">{error}</p>}
      {tooMany ? (
        <p role="alert" className="mt-4 font-bold text-red-700">
          That&apos;s more than {n(MAX_BULK)} rows. Split the list into two files.
        </p>
      ) : over ? (
        <p role="alert" className="mt-4">
          Your plan has room for {n(left)} more. <Link href="/billing" className="link">See bigger plans</Link>
        </p>
      ) : null}
      {rows.length > 0 && (
        <button type="button" onClick={create} disabled={tooMany || over || busy} className="btn mt-6 text-lg">
          {busy && <Loader2 className="h-5 w-5 animate-spin" />}
          Make {codes(rows.length)}
        </button>
      )}
    </div>
  );
}
