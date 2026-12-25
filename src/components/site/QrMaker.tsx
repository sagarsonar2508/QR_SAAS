"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { MAKERS, type MakerKey } from "@/lib/maker";
import { saveDraft } from "@/lib/qr-draft";
import { typeLook } from "./looks";
import { renderQrSvg } from "@/lib/qr-render";

const COLORS = [
  { name: "Black", hex: "#1f2d27" },
  { name: "Green", hex: "#1f7556" },
  { name: "Blue", hex: "#1d4f91" },
  { name: "Red", hex: "#b3261e" },
  { name: "Purple", hex: "#6a3d9a" },
];
const SHAPES = [
  { key: "rounded", label: "Round" },
  { key: "square", label: "Square" },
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
      `<clipPath id="edge"><rect width="1000" height="1160" rx="70"/></clipPath><g clip-path="url(#edge)">` +
      `<rect width="1000" height="1160" fill="#fff"/>${inner}` +
      `<rect y="1000" width="1000" height="160" fill="${color}"/>` +
      `<text x="500" y="${1080 + size * 0.35}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${size}" fill="#fff">${escapeXml(caption)}</text></g></svg>`,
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
  hide = [],
  signedIn = false,
}: {
  start?: MakerKey;
  /** Hide the type buttons, for a page about one kind of code. */
  only?: boolean;
  hide?: MakerKey[];
  signedIn?: boolean;
}) {
  const id = useId();
  const router = useRouter();
  const [kind, setKind] = useState<MakerKey>(start);
  const [values, setValues] = useState<Record<string, string>>({});
  const [caption, setCaption] = useState(MAKERS[start].caption);
  const [color, setColor] = useState(COLORS[0].hex);
  const [shape, setShape] = useState("rounded");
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
    <div className="grid overflow-hidden rounded-3xl bg-white shadow-lift md:grid-cols-[minmax(0,1fr)_minmax(280px,380px)]">
      <div className="p-5 sm:p-8">
        {!only && (
          <div role="group" aria-label="What should the code open?" className="mb-6 flex flex-wrap gap-2">
            {(Object.keys(MAKERS) as MakerKey[]).filter((k) => !hide.includes(k)).map((k) => {
              const { icon: Icon } = typeLook(k);
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={k === kind}
                  onClick={() => choose(k)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-base font-bold sm:px-4 sm:py-2.5 ${
                    k === kind ? "bg-brand-600 text-white" : "bg-gray-50 text-gray-700 hover:bg-brand-100"
                  }`}
                >
                  <Icon className="hidden h-4 w-4 sm:block" /> {MAKERS[k].label}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-5">
          {def.fields.map((f) => (
            <div key={`${kind}-${f.key}`}>
              <label htmlFor={`${id}-${f.key}`} className="mb-1.5 block font-bold">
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
                className="field"
              />
              {f.hint && <p className="mt-1.5 text-sm text-gray-600">{f.hint}</p>}
            </div>
          ))}
        </div>

        <details
          open={options}
          onToggle={(e) => setOptions(e.currentTarget.open)}
          className="mt-6 border-t border-gray-100 pt-5"
        >
          <summary className="cursor-pointer font-bold text-brand-700">Change the words, colour or shape</summary>
          <div className="mt-5 space-y-5">
            <div>
              <label htmlFor={`${id}-caption`} className="mb-1.5 block font-bold">
                Words under the code
              </label>
              <input
                id={`${id}-caption`}
                value={caption}
                maxLength={32}
                onChange={(e) => setCaption(e.target.value)}
                className="field"
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <div role="group" aria-label="Colour" className="flex gap-2.5">
                {COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.name}
                    title={c.name}
                    aria-pressed={c.hex === color}
                    onClick={() => setColor(c.hex)}
                    style={{ background: c.hex }}
                    className={`h-10 w-10 rounded-full border-3 border-white ${c.hex === color ? "ring-3 ring-brand-500" : ""}`}
                  />
                ))}
              </div>
              <div role="group" aria-label="Shape" className="flex rounded-full bg-gray-100 p-1">
                {SHAPES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={s.key === shape}
                    onClick={() => setShape(s.key)}
                    className={`rounded-full px-4 py-2 text-base font-bold ${
                      s.key === shape ? "bg-white text-brand-800 shadow-soft" : "text-gray-600"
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

      <div className="flex flex-col items-center justify-center gap-5 bg-mint p-6 sm:p-8">
        {picture ? (
          <div
            role="img"
            aria-label={ready ? "Your QR code" : "Example QR code"}
            className={`w-44 overflow-hidden rounded-2xl bg-white shadow-soft sm:w-56 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${ready ? "" : "opacity-40"}`}
            dangerouslySetInnerHTML={{ __html: picture.svg }}
          />
        ) : (
          <p className="font-bold">That is too long to fit in a QR code.</p>
        )}

        <div className="w-full max-w-72 space-y-2.5">
          <button type="button" disabled={!ready} onClick={() => save("png")} className="btn w-full">
            <Download className="h-5 w-5" /> Download
          </button>
          {def.editable && (
            <button type="button" disabled={!ready} onClick={makeEditable} className="btn-soft w-full bg-white! hover:bg-brand-100!">
              Make it editable, free
            </button>
          )}
          <p className="text-center text-sm leading-snug text-gray-600" aria-live="polite">
            {failed
              ? "The download didn't work. Try the print shop file below."
              : typed && !ready && picture
                ? "Fill in the details and your code appears here."
                : def.editable
                  ? "Editable codes can open a different link later, and count scans."
                  : "The details are inside the code, so it works without us and never expires."}
          </p>
          {ready && (
            <button type="button" onClick={() => save("svg")} className="link mx-auto block cursor-pointer text-sm">
              File for a print shop (SVG)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
