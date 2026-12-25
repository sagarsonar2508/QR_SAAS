"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { GOALS } from "@/lib/goals";
import { QR_TYPES, buildStaticContent } from "@/lib/qr-types";
import { MODULE_SHAPES, SHAPE_LABELS, renderHalftoneQrSvg, renderQrSvg } from "@/lib/qr-render";
import { clearDraft, readDraft, saveDraft } from "@/lib/qr-draft";
import { typeLook } from "@/components/site/looks";
import Tile from "@/components/site/Tile";
import PictureField, { type Picture } from "./PictureField";
import SmartRedirects, { draftFromRules, rulesFromDraft, type DraftRules } from "./SmartRedirects";
import TypeFields from "./TypeFields";

/** A photo and a PDF are the same goal, so an old ?type=image link still works. */
const goalOf = (key?: string) => (key === "image" ? "pdf" : key && Object.hasOwn(GOALS, key) ? key : null);

export default function NewQrWizard({
  appUrl,
  initialType,
  useDraft = false,
  hide = [],
}: {
  appUrl: string;
  initialType?: string;
  /** Pick up the code this person started on the public maker. */
  useDraft?: boolean;
  hide?: string[];
}) {
  const router = useRouter();
  const [goal, setGoal] = useState<string | null>(goalOf(initialType));
  const [name, setName] = useState("");
  const [payload, setPayload] = useState<Record<string, string>>({});
  const [fgColor, setFgColor] = useState("#1f2d27");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [shape, setShape] = useState("rounded");
  const [logo, setLogo] = useState<Picture | null>(null);
  const [photo, setPhoto] = useState<Picture | null>(null);
  const [rules, setRules] = useState<DraftRules>(() => draftFromRules(null));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // A menu is stored as a PDF or as a picture, whichever was uploaded.
  const type =
    goal === "pdf" && payload.fileUrl && !payload.fileUrl.endsWith(".pdf") ? "image" : goal ? GOALS[goal].type : null;
  const def = type ? QR_TYPES[type] : null;

  // localStorage only exists in the browser, so this can't be initial state.
  useEffect(() => {
    if (!useDraft) return;
    const draft = readDraft();
    const next = goalOf(draft?.type);
    if (!draft || !next) return;
    setGoal(next);
    setName(draft.name);
    setPayload(draft.payload);
    if (draft.shape) setShape(draft.shape);
    if (draft.fgColor) setFgColor(draft.fgColor);
  }, [useDraft]);

  // An editable code holds its future short link, so a stand-in looks the same.
  const previewSvg = useMemo(() => {
    if (!def || !type) return null;
    const content = def.isStatic ? buildStaticContent(type, payload) || appUrl : `${appUrl}/Ab8K29x`;
    const look = { fg: fgColor, bg: bgColor, logoDataUrl: logo?.dataUrl ?? null, size: 480 };
    try {
      return photo
        ? renderHalftoneQrSvg(content, { ...look, imageDataUrl: photo.dataUrl })
        : renderQrSvg(content, { ...look, ecLevel: "M", shape });
    } catch {
      return null;
    }
  }, [def, type, payload, appUrl, fgColor, bgColor, shape, logo, photo]);

  async function onCreate() {
    if (!goal || !type) return;
    setError(null);
    setSaving(true);
    const res = await fetch("/api/qrcodes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        name: name.trim() || (goal === "review" ? "Google reviews" : QR_TYPES[type].label),
        payload,
        fgColor,
        bgColor,
        ecLevel: "M",
        shape,
        logoUrl: logo?.url ?? null,
        blendImageUrl: photo?.url ?? null,
        redirectRules: rulesFromDraft(rules),
      }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      setError(data?.error ?? "That didn't work. Try again.");
      setSaving(false);
      // They have to leave this page to confirm their email or upgrade.
      if (data?.needsVerification || data?.upgrade) saveDraft({ type, name, payload, shape, fgColor });
      return;
    }
    clearDraft();
    router.push(`/qrcodes/${data.id}`);
  }

  if (!goal || !type || !def) {
    return (
      <div>
        <h1 className="sign-type text-3xl">What should people be able to do?</h1>
        <p className="mb-6 mt-1 text-gray-600">Pick one. You can make another code later.</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(GOALS)
            .filter(([key]) => !hide.includes(key))
            .map(([key, g]) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => {
                    setGoal(key);
                    setPayload(key === "wifi" ? { encryption: "WPA" } : {});
                    setError(null);
                  }}
                  className="card flex h-full w-full cursor-pointer items-center gap-4 p-4 text-left sm:p-5"
                >
                  <Tile {...typeLook(key)} />
                  <span>
                    <span className="block text-lg font-bold leading-snug">{g.goal}</span>
                    <span className="text-gray-600">{g.line}</span>
                  </span>
                </button>
              </li>
            ))}
        </ul>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link href="/sets/new" className="rounded-2xl bg-mint p-5 hover:bg-brand-100">
            <span className="block text-lg font-bold">Set up my whole business</span>
            <span className="text-gray-600">A code for every table, room or counter</span>
          </Link>
          <Link href="/qrcodes/bulk" className="rounded-2xl bg-mint p-5 hover:bg-brand-100">
            <span className="block text-lg font-bold">Create from Excel</span>
            <span className="text-gray-600">A code for every row, on Business and Agency</span>
          </Link>
        </div>
      </div>
    );
  }

  const { goal: title, hint } = GOALS[goal];

  return (
    <div>
      <button
        type="button"
        onClick={() => setGoal(null)}
        className="mb-5 inline-flex cursor-pointer items-center gap-1.5 font-bold text-gray-600 hover:text-ink"
      >
        <ArrowLeft className="h-5 w-5" /> Pick something else
      </button>
      <h1 className="sign-type mb-6 flex items-center gap-4 text-2xl sm:text-3xl">
        <Tile {...typeLook(goal)} /> {title}
      </h1>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="card space-y-6 p-5 sm:p-8 lg:col-span-3">
          <TypeFields
            type={type}
            payload={payload}
            onChange={(key, value) => setPayload((p) => ({ ...p, [key]: value }))}
            onError={setError}
            hint={hint}
            menuFiles={goal === "pdf"}
          />

          <div>
            <label htmlFor="code-name" className="mb-1.5 block font-bold">
              Name this code (optional)
            </label>
            <input id="code-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Front counter" className="field" />
            <p className="mt-1.5 text-sm text-gray-600">Only for you, to find it later.</p>
          </div>

          <details className="rounded-2xl bg-gray-50 p-4 sm:p-5">
            <summary className="cursor-pointer font-bold text-brand-700">Change how it looks (optional)</summary>
            <div className="mt-5 space-y-6">
              <div className={photo ? "pointer-events-none opacity-40" : ""}>
                <p className="mb-2 font-bold">Shape</p>
                <div role="group" aria-label="Shape" className="flex flex-wrap gap-2">
                  {MODULE_SHAPES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={shape === s}
                      onClick={() => setShape(s)}
                      className={`cursor-pointer rounded-full px-4 py-2 text-base font-bold ${
                        shape === s ? "bg-brand-600 text-white" : "bg-white text-gray-700 hover:bg-brand-100"
                      }`}
                    >
                      {SHAPE_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-6">
                <label className="font-bold">
                  <span className="mb-1.5 block">Code colour</span>
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-12 w-24 cursor-pointer rounded-xl bg-white p-1" />
                </label>
                <label className="font-bold">
                  <span className="mb-1.5 block">Background</span>
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-12 w-24 cursor-pointer rounded-xl bg-white p-1" />
                </label>
              </div>
              <PictureField title="Logo" text="Sits in the middle of the code" value={logo} onChange={setLogo} onError={setError} />
              <PictureField title="Photo" text="Blends a picture into the whole code" value={photo} onChange={setPhoto} onError={setError} />
              {photo && <p className="text-sm text-gray-600">Scan it with your own phone before you print a lot of them.</p>}
            </div>
          </details>

          {!def.isStatic && type !== "feedback" && type !== "app" && <SmartRedirects value={rules} onChange={setRules} />}

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-bold text-red-800">
              {error}
            </p>
          )}
          <button type="button" onClick={onCreate} disabled={saving} className="btn w-full text-lg">
            {saving && <Loader2 className="h-5 w-5 animate-spin" />}
            Make my code
          </button>
        </div>

        <div className="rounded-2xl bg-mint p-6 text-center lg:sticky lg:top-8 lg:col-span-2">
          <p className="mb-4 text-lg font-bold">Your code</p>
          {previewSvg && (
            <div
              className="mx-auto h-56 w-56 overflow-hidden rounded-2xl bg-white shadow-soft [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: previewSvg }}
            />
          )}
          <p className="mx-auto mt-4 max-w-72 text-gray-600">
            {def.isStatic
              ? "Check the details well. This kind of code can't be changed after you print it, and scans aren't counted."
              : "You can change what it opens at any time, even after you print it."}
          </p>
        </div>
      </div>
    </div>
  );
}
