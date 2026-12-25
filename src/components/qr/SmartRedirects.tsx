"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Monitor,
  MoonStar,
  Plus,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import {
  DAY_LABELS,
  DEFAULT_TIMEZONE,
  MAX_SCHEDULE_RULES,
  type DeviceKey,
  type RedirectRules,
  type ScheduleRule,
} from "@/lib/redirect-rules";

// Editable draft shapes (allow empty fields while typing).
export type DraftScheduleRule = {
  label: string;
  days: number[];
  start: string;
  end: string;
  url: string;
};
export type DraftRules = {
  timezone: string;
  device: Record<DeviceKey, string>;
  schedule: DraftScheduleRule[];
};

const EMPTY_DEVICE: Record<DeviceKey, string> = {
  android: "",
  ios: "",
  tablet: "",
  desktop: "",
};

export function draftFromRules(rules: RedirectRules | null | undefined): DraftRules {
  return {
    timezone: rules?.timezone ?? guessTimezone(),
    device: { ...EMPTY_DEVICE, ...(rules?.device ?? {}) },
    schedule: (rules?.schedule ?? []).map((r) => ({
      label: r.label ?? "",
      days: r.days,
      start: r.start,
      end: r.end,
      url: r.url,
    })),
  };
}

/** Convert a draft to the wire format; null when nothing is configured. */
export function rulesFromDraft(draft: DraftRules): RedirectRules | null {
  const device: Partial<Record<DeviceKey, string>> = {};
  for (const [k, v] of Object.entries(draft.device)) {
    if (v.trim()) device[k as DeviceKey] = v.trim();
  }
  const schedule: ScheduleRule[] = draft.schedule
    .filter((r) => r.days.length || r.url.trim() || r.label.trim())
    .map((r) => ({
      ...(r.label.trim() ? { label: r.label.trim() } : {}),
      days: r.days,
      start: r.start,
      end: r.end,
      url: r.url.trim(),
    }));
  if (!Object.keys(device).length && !schedule.length) return null;
  return {
    timezone: draft.timezone || DEFAULT_TIMEZONE,
    ...(Object.keys(device).length ? { device } : {}),
    ...(schedule.length ? { schedule } : {}),
  };
}

function guessTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const COMMON_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Berlin",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
];

const DEVICE_META: { key: DeviceKey; label: string; icon: React.ReactNode; hint: string }[] = [
  { key: "android", label: "Android", icon: <Smartphone className="w-4 h-4" />, hint: "Google Play link" },
  { key: "ios", label: "iPhone", icon: <Smartphone className="w-4 h-4" />, hint: "App Store link" },
  { key: "tablet", label: "Tablet or iPad", icon: <Tablet className="w-4 h-4" />, hint: "" },
  { key: "desktop", label: "Computer", icon: <Monitor className="w-4 h-4" />, hint: "Your website" },
];

const inputCls = "field";

function isOvernight(r: DraftScheduleRule) {
  return r.start && r.end && r.end <= r.start;
}

export default function SmartRedirects({
  value,
  onChange,
  defaultOpen = false,
}: {
  value: DraftRules;
  onChange: (next: DraftRules) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  const activeCount = useMemo(() => {
    const devices = Object.values(value.device).filter((v) => v.trim()).length;
    const rules = value.schedule.length;
    return devices + rules;
  }, [value]);

  const set = (patch: Partial<DraftRules>) => onChange({ ...value, ...patch });

  const setRule = (i: number, patch: Partial<DraftScheduleRule>) => {
    const schedule = value.schedule.map((r, idx) => (idx === i ? { ...r, ...patch } : r));
    set({ schedule });
  };

  const timezones = useMemo(() => {
    const tz = value.timezone;
    return COMMON_TIMEZONES.includes(tz) ? COMMON_TIMEZONES : [tz, ...COMMON_TIMEZONES];
  }, [value.timezone]);

  return (
    <div className="rounded-2xl bg-gray-50 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex cursor-pointer items-center gap-3 p-4 sm:p-5 text-left"
      >
        <span className="flex-1">
          <span className="block font-bold text-brand-700">Open different links at different times (optional)</span>
          <span className="mt-0.5 block text-gray-600">Lunch menu by day, dinner menu at night</span>
        </span>
        {activeCount > 0 && (
          <span className="bg-brand-100 text-brand-700 text-sm font-bold rounded-full px-3 py-1">
            {activeCount} set
          </span>
        )}
        <ChevronDown
          className={`w-5 h-5 text-brand-600 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-8 p-4 pt-1 sm:p-5 sm:pt-1">
          {/* ── Day & time schedule ─────────────────────────────── */}
          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">By day and time</p>
              <select
                value={value.timezone}
                onChange={(e) => set({ timezone: e.target.value })}
                className="rounded-lg bg-white px-3 py-2 text-sm text-gray-700"
                aria-label="Time zone"
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            <p className="mb-4 text-gray-600">
              At these times the code opens the link you give here. The rest of the time it opens the normal one.
            </p>

            <div className="space-y-3">
              {value.schedule.map((rule, i) => (
                <div key={i} className="space-y-4 rounded-2xl bg-white p-4 shadow-soft">
                  <div className="flex items-center gap-2">
                    <input
                      value={rule.label}
                      onChange={(e) => setRule(i, { label: e.target.value })}
                      aria-label="Name for this time"
                      placeholder="Dinner menu"
                      className="field min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        set({ schedule: value.schedule.filter((_, idx) => idx !== i) })
                      }
                      className="rounded-full p-3 text-red-700 hover:bg-red-50"
                      aria-label="Remove this time"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {DAY_LABELS.map((d, dayIdx) => {
                      const on = rule.days.includes(dayIdx);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            setRule(i, {
                              days: on
                                ? rule.days.filter((x) => x !== dayIdx)
                                : [...rule.days, dayIdx].sort(),
                            })
                          }
                          className={`h-11 w-12 rounded-full text-sm font-bold transition-colors ${
                            on
                              ? "bg-brand-600 text-white"
                              : "bg-gray-100 text-gray-600 hover:bg-brand-100"
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        setRule(i, {
                          days: rule.days.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6],
                        })
                      }
                      className="h-11 rounded-full px-4 text-sm font-bold text-brand-700 hover:bg-brand-50"
                    >
                      {rule.days.length === 7 ? "Clear" : "Every day"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-bold">
                        From
                      </label>
                      <input
                        type="time"
                        value={rule.start}
                        onChange={(e) => setRule(i, { start: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold">
                        Until
                      </label>
                      <input
                        type="time"
                        value={rule.end}
                        onChange={(e) => setRule(i, { end: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  {isOvernight(rule) && (
                    <p className="flex items-center gap-1.5 text-sm text-brand-700">
                      <MoonStar className="w-3.5 h-3.5" />
                      Ends at {rule.end} the next day
                    </p>
                  )}

                  <div>
                    <label className="mb-1 block font-bold">
                      Open this link
                    </label>
                    <input
                      type="url"
                      value={rule.url}
                      onChange={(e) => setRule(i, { url: e.target.value })}
                      placeholder="yourwebsite.com/dinner"
                      className={inputCls}
                    />
                  </div>
                </div>
              ))}
            </div>

            {value.schedule.length < MAX_SCHEDULE_RULES && (
              <button
                type="button"
                onClick={() =>
                  set({
                    schedule: [
                      ...value.schedule,
                      { label: "", days: [0, 1, 2, 3, 4, 5, 6], start: "09:00", end: "18:00", url: "" },
                    ],
                  })
                }
                className="btn-soft btn-sm mt-4"
              >
                <Plus className="w-5 h-5" /> Add a time
              </button>
            )}
          </div>

          {/* ── Device targeting ────────────────────────────────── */}
          <div>
            <p className="mb-1 font-bold">By type of phone</p>
            <p className="mb-4 text-gray-600">Leave a box empty to open the normal link. These win over the times above.</p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {DEVICE_META.map((d) => (
                <div key={d.key}>
                  <label className="flex items-center gap-2 mb-1 font-bold">
                    {d.icon} {d.label}
                  </label>
                  <input
                    type="url"
                    value={value.device[d.key]}
                    onChange={(e) =>
                      set({ device: { ...value.device, [d.key]: e.target.value } })
                    }
                    placeholder={d.hint}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
