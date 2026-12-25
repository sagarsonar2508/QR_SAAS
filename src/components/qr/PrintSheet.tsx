"use client";

import { useState } from "react";
import Link from "next/link";
import { Printer } from "lucide-react";

// Sizes in millimetres on A4 (210 x 297) with a 10 mm margin. Text is sized in
// "cqw", so it scales with the sign and the screen preview matches the paper.
const LAYOUTS = {
  poster: { label: "Poster, 1 per page", cols: 1, height: 270 },
  stand: { label: "Counter sign, 2 per page", cols: 1, height: 135 },
  card: { label: "Table card, 4 per page", cols: 2, height: 135 },
  sticker: { label: "Sticker, 12 per page", cols: 3, height: 67 },
} as const;
type Layout = keyof typeof LAYOUTS;

const LOOKS = {
  yellow: { label: "Yellow", bg: "#ffd400", fg: "#161613" },
  black: { label: "Black", bg: "#161613", fg: "#ffffff" },
  white: { label: "White, saves ink", bg: "#ffffff", fg: "#161613" },
} as const;
type Look = keyof typeof LOOKS;

export default function PrintSheet({
  codes,
  words: firstWords,
  back,
}: {
  codes: { id: string; name: string; type: string }[];
  words: string;
  back: string;
}) {
  const many = codes.length > 1;
  const [layout, setLayout] = useState<Layout>(many ? "sticker" : "stand");
  const [look, setLook] = useState<Look>("yellow");
  const [words, setWords] = useState(firstWords);
  const [names, setNames] = useState(many);
  const [copies, setCopies] = useState(true);

  const { cols, height } = LAYOUTS[layout];
  const { bg, fg } = LOOKS[look];
  const perPage = cols * Math.floor(277 / height);
  // One code on its own fills the page, so no paper is wasted.
  const items = !many && copies ? Array.from({ length: perPage }, () => codes[0]) : codes;
  const pages = Array.from({ length: Math.ceil(items.length / perPage) }, (_, i) =>
    items.slice(i * perPage, (i + 1) * perPage)
  );
  const wide = layout === "stand";

  const field = "border-2 border-ink bg-white px-3 py-2 text-base";
  return (
    <div className="min-h-screen bg-[#e9e6d9] print:min-h-0 print:bg-white">
      <style>{`@page{size:A4;margin:10mm}@media print{html,body{background:#fff}}`}</style>

      <div className="border-b-2 border-ink bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end gap-4 px-4 py-4">
          <Link href={back} className="w-full text-sm font-semibold underline underline-offset-4">
            Back
          </Link>
          <label className="text-sm font-semibold">
            <span className="mb-1 block">Words</span>
            <input value={words} maxLength={40} onChange={(e) => setWords(e.target.value)} className={field} />
          </label>
          <label className="text-sm font-semibold">
            <span className="mb-1 block">Size</span>
            <select value={layout} onChange={(e) => setLayout(e.target.value as Layout)} className={field}>
              {Object.entries(LAYOUTS).map(([k, l]) => (
                <option key={k} value={k}>{l.label}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            <span className="mb-1 block">Colour</span>
            <select value={look} onChange={(e) => setLook(e.target.value as Look)} className={field}>
              {Object.entries(LOOKS).map(([k, l]) => (
                <option key={k} value={k}>{l.label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 py-2.5 text-sm font-semibold">
            <input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} className="h-5 w-5 accent-ink" />
            Print the name
          </label>
          {!many && perPage > 1 && (
            <label className="flex items-center gap-2 py-2.5 text-sm font-semibold">
              <input type="checkbox" checked={copies} onChange={(e) => setCopies(e.target.checked)} className="h-5 w-5 accent-ink" />
              Fill the page
            </label>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-ink px-5 py-3 font-semibold text-white hover:bg-black"
          >
            <Printer className="h-4 w-4" /> Print or save PDF
          </button>
        </div>
      </div>

      <div className="overflow-x-auto py-6 print:overflow-visible print:p-0">
        {pages.map((page, i) => (
          <div
            key={i}
            className={`mx-auto mb-6 w-[210mm] bg-white p-[10mm] shadow print:mb-0 print:w-auto print:p-0 print:shadow-none ${i < pages.length - 1 ? "print:break-after-page" : ""}`}
          >
            <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {page.map((c, j) => (
                <div key={j} style={{ height: `${height}mm`, containerType: "size" }} className="break-inside-avoid border border-dashed border-gray-400 p-[2mm]">
                  <div
                    style={{ background: bg, color: fg, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
                    className={`flex h-full items-center justify-center overflow-hidden text-center ${wide ? "flex-row gap-[6%] px-[5%]" : "flex-col gap-[4%] p-[5%]"}`}
                  >
                    {words && (
                      <p
                        className="sign-type text-balance"
                        style={{ fontSize: wide ? "9cqw" : "10.5cqw", maxWidth: wide ? "42%" : undefined, textAlign: wide ? "left" : "center", lineHeight: 1.05 }}
                      >
                        {words}
                      </p>
                    )}
                    <div className="flex shrink-0 flex-col items-center" style={{ width: wide ? "min(46cqw, 80cqh)" : "min(72cqw, 62cqh)" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/qrcodes/${c.id}/image?format=svg`} alt={`QR code for ${c.name}`} className="aspect-square w-full bg-white p-[3%]" />
                      {names && (
                        <p className="mt-[3%] line-clamp-2 font-semibold" style={{ fontSize: wide ? "2.8cqw" : "5cqw" }}>
                          {c.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="px-4 text-center text-sm print:hidden">
          In the print window, choose A4 and switch on “Background graphics”. Cut along the dashed lines.
        </p>
      </div>
    </div>
  );
}
