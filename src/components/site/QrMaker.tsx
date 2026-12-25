"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { MAKERS, type MakerKey } from "@/lib/maker";
import { saveDraft } from "@/lib/qr-draft";
import { renderQrSvg } from "@/lib/qr-render";

const COLORS = ["#161613", "#0B3D91", "#0A6B3D", "#B3261E", "#6A1B6A"];
const SHAPES = [
  { key: "square", label: "Square" },
  { key: "rounded", label: "Round" },
  { key: "dots", label: "Dots" },
];

const escapeXml = (s: string) =>
  s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The code with its caption underneath, as one printable picture. */
function sticker(qrSvg: string, caption: string, color: string) {
  const inner = qrSvg.replace("<svg ", '<svg x="0" y="0" ').replace(/width="\d+" height="\d+"/, 'width="1000" height="1000"');
  if (!caption) return { svg: qrSvg.replace(/width="\d+" height="\d+"/, 'width="1000" height="1000"'), w: 1000, h: 1000 };
  const size = Math.min(92, 1560 / Math.max(caption.length, 1));
  return {
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1160" viewBox="0 0 1000 1160">` +
      `<rect width="1000" height="1160" fill="#fff"/>${inner}` +
      `<rect y="1000" width="1000" height="160" fill="${color}"/>` +
      `<text x="500" y="${1080 + size * 0.35}" text-anchor="middle" font-family="Archivo, Arial, Helvetica, sans-serif" font-weight="700" font-size="${size}" fill="#fff">${escapeXml(caption)}</text></svg>`,
    w: 1000,
    h: 1160,
  };
}

function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

async function toPng(svg: string, w: number, h: number): Promise<Blob> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = w * 2;
  canvas.height = h * 2;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/png")
  );
}

export default function QrMaker({
  start = "link",
  only = false,
  signedIn = false,
}: {
  start?: MakerKey;
  /** Hide the type buttons, for a page about one kind of code. */
  only?: boolean;
  signedIn?: boolean;
}) {
  const id = useId();
  const router = useRouter();
  const [kind, setKind] = useState<MakerKey>(start);
  const [values, setValues] = useState<Record<string, string>>({});
  const [caption, setCaption] = useState(MAKERS[start].caption);
  const [color, setColor] = useState(COLORS[0]);
  const [shape, setShape] = useState("square");
  const [failed, setFailed] = useState(false);
  // Room to spare on a wide screen; on a phone it would push the code down.
  const [options, setOptions] = useState(false);
  useEffect(() => setOptions(window.matchMedia("(min-width: 768px)").matches), []);

  const def = MAKERS[kind];
  const content = def.content(values);
  const typed = Object.values(values).some((v) => v.trim());

  const picture = useMemo(() => {
    const build = (text: string) =>
      sticker(renderQrSvg(text, { fg: color, shape, ecLevel: "M", size: 1000 }), caption.trim(), color);
    try {
      return build(content ?? "https://qrveda.com");
    } catch {
      return null; // Longer than a QR code can hold.
    }
  }, [content, caption, color, shape]);

  const ready = Boolean(content && picture);

  function choose(next: MakerKey) {
    setKind(next);
    setValues({});
    setCaption(MAKERS[next].caption);
  }

  async function save(format: "png" | "svg") {
    if (!ready || !picture) return;
    setFailed(false);
    try {
      const blob =
        format === "svg"
          ? new Blob([picture.svg], { type: "image/svg+xml" })
          : await toPng(picture.svg, picture.w, picture.h);
      download(blob, `qr-${kind}.${format}`);
    } catch {
      setFailed(true);
    }
  }

  function makeEditable() {
    if (!def.editable || !content) return;
    saveDraft({ ...def.editable(values), shape, fgColor: color });
    const next = "/qrcodes/new?draft=1";
    router.push(signedIn ? next : `/signup?next=${encodeURIComponent(next)}`);
  }

  return (
    <div className="grid border-2 border-ink bg-white md:grid-cols-[minmax(0,1fr)_minmax(260px,360px)]">
      <div className="p-4 sm:p-6">
        {!only && (
          <div role="group" aria-label="What should the code open?" className="-mx-1 mb-5 flex flex-wrap gap-1">
            {(Object.keys(MAKERS) as MakerKey[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={k === kind}
                onClick={() => choose(k)}
                className={`px-3 py-2 text-sm font-semibold ${
                  k === kind ? "bg-ink text-white" : "text-ink hover:bg-sign"
                }`}
              >
                {MAKERS[k].label}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {def.fields.map((f) => (
            <div key={`${kind}-${f.key}`}>
              <label htmlFor={`${id}-${f.key}`} className="mb-1 block text-sm font-semibold">
                {f.label}
              </label>
              <input
                id={`${id}-${f.key}`}
                type={f.input === "tel" || f.input === "email" ? f.input : "text"}
                inputMode={f.key === "url" ? "url" : undefined}
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                value={values[f.key] ?? ""}
                placeholder={f.placeholder}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                className="w-full border-2 border-ink bg-white px-3 py-2.5 text-base placeholder:text-[#76746a]"
              />
              {f.hint && <p className="mt-1 text-sm text-[#5b594f]">{f.hint}</p>}
            </div>
          ))}
        </div>

        <details
          open={options}
          onToggle={(e) => setOptions(e.currentTarget.open)}
          className="mt-5 border-t border-[#d9d6c8] pt-4"
        >
          <summary className="cursor-pointer text-sm font-semibold underline underline-offset-4">
            Change the words, colour or shape
          </summary>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor={`${id}-caption`} className="mb-1 block text-sm font-semibold">
                Words under the code
              </label>
              <input
                id={`${id}-caption`}
                value={caption}
                maxLength={32}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full border-2 border-ink px-3 py-2 text-base"
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <div role="group" aria-label="Colour" className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Colour ${c}`}
                    aria-pressed={c === color}
                    onClick={() => setColor(c)}
                    style={{ background: c }}
                    className={`h-9 w-9 border-2 border-white ${c === color ? "ring-3 ring-ink" : ""}`}
                  />
                ))}
              </div>
              <div role="group" aria-label="Shape" className="flex">
                {SHAPES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={s.key === shape}
                    onClick={() => setShape(s.key)}
                    className={`border-2 border-ink px-3 py-1.5 text-sm font-semibold not-first:-ml-0.5 ${
                      s.key === shape ? "bg-ink text-white" : "bg-white"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </details>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 border-t-2 border-ink bg-sign p-5 md:border-l-2 md:border-t-0">
        {picture ? (
          <div
            role="img"
            aria-label={ready ? "Your QR code" : "Example QR code"}
            className={`w-44 bg-white p-2 sm:w-52 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${ready ? "" : "opacity-35"}`}
            dangerouslySetInnerHTML={{ __html: picture.svg }}
          />
        ) : (
          <p className="text-sm font-semibold">That is too long to fit in a QR code.</p>
        )}

        <div className="w-full max-w-64 space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!ready}
              onClick={() => save("png")}
              className="flex flex-1 items-center justify-center gap-2 bg-ink px-4 py-3 font-semibold text-white hover:bg-black disabled:opacity-40"
            >
              <Download className="h-4 w-4" /> Download
            </button>
            <button
              type="button"
              disabled={!ready}
              onClick={() => save("svg")}
              title="Vector file for print shops"
              className="border-2 border-ink px-3 py-3 font-semibold hover:bg-white disabled:opacity-40"
            >
              SVG
            </button>
          </div>
          {def.editable && (
            <button
              type="button"
              disabled={!ready}
              onClick={makeEditable}
              className="w-full border-2 border-ink bg-white px-4 py-3 font-semibold hover:bg-[#fff8d1] disabled:opacity-40"
            >
              Make it editable, free
            </button>
          )}
          <p className="text-center text-sm leading-snug" aria-live="polite">
            {failed
              ? "The download didn't work. Try the SVG button."
              : typed && !ready && picture
                ? "Fill in the details and your code appears here."
                : def.editable
                  ? "Editable codes can open a different link later, and count scans."
                  : "The details are inside the code, so it works without us and never expires."}
          </p>
        </div>
      </div>
    </div>
  );
}
