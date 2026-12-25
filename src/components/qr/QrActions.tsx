"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pause, Play, Trash2 } from "lucide-react";
import { MODULE_SHAPES, SHAPE_LABELS, type ModuleShape } from "@/lib/qr-render";
import type { RedirectRules } from "@/lib/redirect-rules";
import TypeFields from "./TypeFields";
import SmartRedirects, {
  draftFromRules,
  rulesFromDraft,
  type DraftRules,
} from "./SmartRedirects";

type QrLite = {
  id: string;
  name: string;
  type: string;
  payload: Record<string, string>;
  active: boolean;
  isDynamic: boolean;
  shape: string;
  label: string | null;
  redirectRules: RedirectRules | null;
};

export default function QrActions({ qr }: { qr: QrLite }) {
  const router = useRouter();
  const smartEligible = qr.isDynamic && qr.type !== "feedback" && qr.type !== "app";
  const [name, setName] = useState(qr.name);
  const [label, setLabel] = useState(qr.label ?? "");
  const [shape, setShape] = useState(qr.shape);
  const [payload, setPayload] = useState<Record<string, string>>(qr.payload);
  const [rules, setRules] = useState<DraftRules>(() => draftFromRules(qr.redirectRules));
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function patch(body: object) {
    const res = await fetch(`/api/qrcodes/${qr.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Something went wrong");
    }
  }

  async function onSave() {
    setError(null);
    setSaving(true);
    setSaved(false);
    try {
      await patch({
        name,
        label,
        payload,
        shape,
        ...(smartEligible ? { redirectRules: rulesFromDraft(rules) } : {}),
      });
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function onToggleActive() {
    setToggling(true);
    try {
      await patch({ active: !qr.active });
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setToggling(false);
    }
  }

  async function onDelete() {
    if (!confirm(`Delete "${qr.name}"? Printed copies will stop working. This can't be undone.`)) {
      return;
    }
    const res = await fetch(`/api/qrcodes/${qr.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/qrcodes");
      router.refresh();
    }
  }

  return (
    <div className="card space-y-6 p-5 sm:p-8">
      <div>
        <h2 className="text-xl font-bold">{qr.isDynamic ? "Change this code" : "Details"}</h2>
        <p className="mt-1 text-gray-600">
          {qr.isDynamic
            ? "Save a change and every printed copy opens the new one straight away."
            : "This code can't be changed once it's printed. Saving here changes only the copies you download from now on."}
        </p>
      </div>

      <TypeFields
        type={qr.type}
        payload={payload}
        onChange={(key, value) => setPayload((p) => ({ ...p, [key]: value }))}
        onError={setError}
      />

      {smartEligible && <SmartRedirects value={rules} onChange={setRules} defaultOpen={!!qr.redirectRules} />}

      <details className="rounded-2xl bg-gray-50 p-4 sm:p-5">
        <summary className="cursor-pointer font-bold text-brand-700">Name, group and shape</summary>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="code-name" className="mb-1.5 block font-bold">Name</label>
            <input id="code-name" value={name} onChange={(e) => setName(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="code-label" className="mb-1.5 block font-bold">Group</label>
            <input id="code-label" value={label} maxLength={40} placeholder="A client or a branch" onChange={(e) => setLabel(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="code-shape" className="mb-1.5 block font-bold">Shape</label>
            <select id="code-shape" value={shape} onChange={(e) => setShape(e.target.value)} className="field">
              {MODULE_SHAPES.map((s) => (
                <option key={s} value={s}>{SHAPE_LABELS[s as ModuleShape]}</option>
              ))}
            </select>
          </div>
        </div>
      </details>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-bold text-red-800">{error}</p>
      )}

      <button type="button" onClick={onSave} disabled={saving} className="btn w-full sm:w-auto">
        {saving && <Loader2 className="h-5 w-5 animate-spin" />}
        {saved ? "Saved" : "Save changes"}
      </button>

      <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
        {qr.isDynamic && (
          <button type="button" onClick={onToggleActive} disabled={toggling} className="btn-soft btn-sm">
            {qr.active ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {qr.active ? "Switch off for now" : "Switch on again"}
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-bold text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-5 w-5" /> Delete
        </button>
      </div>
    </div>
  );
}
