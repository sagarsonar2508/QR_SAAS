"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { DOC_FILES, MAX_PLACES, SET_KINDS } from "@/lib/sets";
import FileField from "@/components/qr/FileField";
import Tile from "@/components/site/Tile";
import { kindLook } from "./kindLooks";

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-2xl border-2 px-4 py-3 text-left font-bold ${
        on ? "border-brand-500 bg-brand-50 text-brand-800" : "border-gray-200 text-gray-600 hover:border-brand-300"
      }`}
    >
      {children}
    </button>
  );
}

function Extra({ checked, onChange, title, text }: { checked: boolean; onChange: (v: boolean) => void; title: string; text: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-gray-200 p-4 hover:border-brand-300">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-brand-600" />
      <span>
        <span className="block font-bold">{title}</span>
        <span className="text-gray-600">{text}</span>
      </span>
    </label>
  );
}

/** `left` is how many more codes the plan allows, or null for no limit. */
export default function SetWizard({ kind, left }: { kind: string; left: number | null }) {
  const def = SET_KINDS[kind];
  const router = useRouter();
  const [name, setName] = useState("");
  const [isFile, setIsFile] = useState(true);
  const [url, setUrl] = useState("");
  const [each, setEach] = useState(true);
  const [place, setPlace] = useState(def.place);
  // Start inside the plan's limit, so a free account can finish without editing.
  const [count, setCount] = useState(left === null ? def.places : Math.max(1, Math.min(def.places, left - 1)));
  const [wantFeedback, setWantFeedback] = useState(left === null || left > 1);
  const [wantReview, setWantReview] = useState(false);
  const [googleReviewUrl, setGoogleReviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = (each ? count : 1) + (wantFeedback ? 1 : 0) + (wantReview ? 1 : 0);
  const over = left !== null && total > left;
  const missing = !name.trim() ? "Type a name first." : !url.trim() ? `Add your ${def.doc} first.` : null;

  async function onCreate() {
    setError(null);
    setSaving(true);
    const res = await fetch("/api/suites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        name,
        menu: { kind: isFile ? "pdf" : "url", url },
        tables: each ? count : 0,
        place,
        feedback: { enabled: wantFeedback, googleReviewUrl },
        review: { enabled: wantReview, googleReviewUrl },
      }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      setError(data?.error ?? "That didn't work. Try again.");
      setSaving(false);
      return;
    }
    router.push(`/sets/${data.id}`);
  }

  return (
    <div className="max-w-2xl">
      <Link href="/sets/new" className="mb-5 inline-flex items-center gap-1.5 font-bold text-gray-600 hover:text-ink">
        <ArrowLeft className="h-5 w-5" /> Back
      </Link>
      <h1 className="sign-type mb-6 flex items-center gap-4 text-2xl sm:text-3xl">
        <Tile {...kindLook(kind)} /> {def.label}
      </h1>

      <div className="card space-y-8 p-5 sm:p-8">
        <div>
          <label htmlFor="set-name" className="mb-1.5 block text-lg font-bold">
            1. What is it called?
          </label>
          <input id="set-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder={def.example} className="field" />
        </div>

        <fieldset>
          <legend className="mb-2 text-lg font-bold">2. Add your {def.doc}</legend>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <Choice on={isFile} onClick={() => { setIsFile(true); setUrl(""); }}>Photo or PDF</Choice>
            <Choice on={!isFile} onClick={() => { setIsFile(false); setUrl(""); }}>A web link</Choice>
          </div>
          {isFile ? (
            <FileField value={url} accept={DOC_FILES} onUploaded={setUrl} onError={setError} />
          ) : (
            <input value={url} type="url" aria-label={`Link to your ${def.doc}`} onChange={(e) => setUrl(e.target.value)} placeholder="yourwebsite.com" className="field" />
          )}
          <p className="mt-2 text-gray-600">You can swap it any time. The printed codes stay the same.</p>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-lg font-bold">3. Where will the codes go?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <Choice on={each} onClick={() => setEach(true)}>A code for each place</Choice>
            <Choice on={!each} onClick={() => setEach(false)}>The same code everywhere</Choice>
          </div>
          {each && (
            <div className="mt-4 flex flex-wrap gap-4">
              <label className="font-bold">
                <span className="mb-1.5 block">How many?</span>
                <input
                  type="number"
                  min={1}
                  max={MAX_PLACES}
                  value={count || ""}
                  onChange={(e) => setCount(Math.max(0, Math.min(MAX_PLACES, Math.trunc(Number(e.target.value)) || 0)))}
                  className="field w-28!"
                />
              </label>
              <label className="min-w-40 flex-1 font-bold">
                <span className="mb-1.5 block">What do you call each one?</span>
                <input value={place} maxLength={24} onChange={(e) => setPlace(e.target.value)} className="field" />
              </label>
              <p className="w-full text-gray-600">
                They will be named {place.trim() || def.place} 1{count > 1 ? `, ${place.trim() || def.place} 2` : ""}
                {count > 2 ? " and so on" : ""}, so you can see which one gets scanned.
              </p>
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-lg font-bold">4. Anything else?</legend>
          <div className="space-y-3">
            <Extra checked={wantFeedback} onChange={setWantFeedback} title="A feedback code" text="People give you stars and a comment. Only you see them." />
            <Extra checked={wantReview} onChange={setWantReview} title="A Google review code" text="Opens your Google review page." />
            {(wantFeedback || wantReview) && (
              <label className="block font-bold">
                <span className="mb-1.5 block">Your Google review link{wantReview ? "" : " (optional)"}</span>
                <input type="url" value={googleReviewUrl} onChange={(e) => setGoogleReviewUrl(e.target.value)} placeholder="g.page/r/…/review" className="field" />
                <span className="mt-1.5 block font-normal text-gray-600">
                  Open your Google Business Profile, press “Ask for reviews” and copy the link.
                </span>
              </label>
            )}
          </div>
        </fieldset>

        <div>
          {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 font-bold text-red-800">{error}</p>}
          {over && (
            <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-amber-900">
              This makes {total} codes and your plan has room for {left}. Use fewer, or{" "}
              <Link href="/billing" className="link">see bigger plans</Link>.
            </p>
          )}
          <button
            type="button"
            onClick={onCreate}
            disabled={saving || Boolean(missing) || over || (each && !count)}
            className="btn w-full text-lg"
          >
            {saving && <Loader2 className="h-5 w-5 animate-spin" />}
            Make {total} {total === 1 ? "code" : "codes"}
          </button>
          {missing && <p className="mt-2 text-center text-gray-600">{missing}</p>}
        </div>
      </div>
    </div>
  );
}
