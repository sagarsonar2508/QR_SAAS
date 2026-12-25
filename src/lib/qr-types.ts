// Shared between server and client — keep this file free of server-only imports.

export type FieldDef = {
  key: string;
  label: string;
  input: "text" | "url" | "tel" | "email" | "textarea" | "select" | "file";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  accept?: string;
  hint?: string;
};

export type QrTypeDef = {
  label: string;
  description: string;
  /** Static types encode their payload directly into the QR image —
   *  no redirect, no scan analytics, cannot be edited after printing. */
  isStatic?: boolean;
  fields: FieldDef[];
};

export const QR_TYPES: Record<string, QrTypeDef> = {
  website: {
    label: "Website",
    description: "Open any web page or link",
    fields: [
      {
        key: "url",
        label: "Website URL",
        input: "url",
        required: true,
        placeholder: "https://example.com",
      },
    ],
  },
  page: {
    label: "Links page",
    description: "One page with your menu, phone, WhatsApp, map and reviews. No website needed",
    fields: [
      { key: "title", label: "Business name", input: "text", placeholder: "Sharma's Kitchen", required: true },
      { key: "about", label: "A line about you", input: "textarea", placeholder: "North Indian food, open since 1998" },
      { key: "hours", label: "Opening hours", input: "text", placeholder: "Every day, 11 am to 11 pm" },
      { key: "logoUrl", label: "Logo or photo", input: "file", accept: "image/png,image/jpeg,image/webp" },
      { key: "menuUrl", label: "Menu or price list (PDF or picture)", input: "file", accept: "application/pdf,image/png,image/jpeg,image/webp" },
      { key: "whatsapp", label: "WhatsApp number, with country code", input: "tel", placeholder: "+91 98765 43210" },
      { key: "phone", label: "Phone number", input: "tel", placeholder: "+91 98765 43210" },
      { key: "map", label: "Address or Google Maps link", input: "text", placeholder: "12 Hill Road, Bandra, Mumbai" },
      { key: "booking", label: "Booking link", input: "url" },
      { key: "review", label: "Google review link", input: "url", placeholder: "https://g.page/r/…/review" },
      { key: "instagram", label: "Instagram name", input: "text", placeholder: "sharmaskitchen" },
      { key: "website", label: "Website", input: "url" },
      { key: "email", label: "Email", input: "email" },
      { key: "link1Label", label: "Extra button: words", input: "text", placeholder: "Order online" },
      { key: "link1Url", label: "Extra button: link", input: "url" },
      { key: "link2Label", label: "Second extra button: words", input: "text" },
      { key: "link2Url", label: "Second extra button: link", input: "url" },
    ],
  },
  whatsapp: {
    label: "WhatsApp",
    description: "Start a WhatsApp chat with a prefilled message",
    fields: [
      {
        key: "phone",
        label: "WhatsApp number (with country code)",
        input: "tel",
        required: true,
        placeholder: "+91 98765 43210",
      },
      {
        key: "message",
        label: "Prefilled message (optional)",
        input: "textarea",
        placeholder: "Hi! I saw your QR code…",
      },
    ],
  },
  phone: {
    label: "Phone Call",
    description: "Dial a phone number on scan",
    fields: [
      {
        key: "phone",
        label: "Phone number",
        input: "tel",
        required: true,
        placeholder: "+91 98765 43210",
      },
    ],
  },
  email: {
    label: "Email",
    description: "Compose an email to your address",
    fields: [
      {
        key: "email",
        label: "Email address",
        input: "email",
        required: true,
        placeholder: "hello@business.com",
      },
      { key: "subject", label: "Subject (optional)", input: "text" },
      { key: "body", label: "Message (optional)", input: "textarea" },
    ],
  },
  sms: {
    label: "SMS",
    description: "Send a text message to your number",
    fields: [
      {
        key: "phone",
        label: "Phone number",
        input: "tel",
        required: true,
        placeholder: "+91 98765 43210",
      },
      { key: "message", label: "Prefilled message (optional)", input: "textarea" },
    ],
  },
  upi: {
    label: "UPI Payment",
    description: "Accept payments to your UPI ID",
    // UPI apps read the payment details from the code itself and reject a web
    // link, so this can't go through our redirect.
    isStatic: true,
    fields: [
      {
        key: "pa",
        label: "UPI ID (VPA)",
        input: "text",
        required: true,
        placeholder: "business@okhdfcbank",
      },
      {
        key: "pn",
        label: "Payee name",
        input: "text",
        required: true,
        placeholder: "My Business",
      },
      {
        key: "am",
        label: "Amount in ₹ (optional — leave empty to let customer enter)",
        input: "text",
        placeholder: "199",
      },
      { key: "tn", label: "Note (optional)", input: "text", placeholder: "Table 4" },
    ],
  },
  pdf: {
    label: "PDF / Menu",
    description: "Upload a PDF — perfect for menus and brochures",
    fields: [
      {
        key: "fileUrl",
        label: "PDF file",
        input: "file",
        required: true,
        accept: "application/pdf",
      },
    ],
  },
  image: {
    label: "Image",
    description: "Upload an image or poster",
    fields: [
      {
        key: "fileUrl",
        label: "Image file",
        input: "file",
        required: true,
        accept: "image/png,image/jpeg,image/webp,image/gif",
      },
    ],
  },
  app: {
    label: "App download",
    description: "iPhones open the App Store and Android phones open Google Play",
    fields: [
      { key: "ios", label: "App Store link", input: "url", placeholder: "https://apps.apple.com/app/…" },
      { key: "android", label: "Google Play link", input: "url", placeholder: "https://play.google.com/store/apps/details?id=…" },
      { key: "other", label: "Link for everyone else (optional)", input: "url", placeholder: "https://example.com", hint: "Opens on computers and other phones." },
    ],
  },
  location: {
    label: "Map location",
    description: "Open your address in Google Maps",
    fields: [
      { key: "place", label: "Address or Google Maps link", input: "text", required: true, placeholder: "12 Hill Road, Bandra, Mumbai" },
    ],
  },
  feedback: {
    label: "Feedback",
    description: "Collect private ratings, then offer every customer your Google review link",
    fields: [
      {
        key: "question",
        label: "Question shown to customers (optional)",
        input: "text",
        placeholder: "How was your experience?",
      },
      {
        key: "googleReviewUrl",
        label: "Google review link (optional)",
        input: "url",
        placeholder: "https://g.page/r/…/review",
        hint: "Shown to every customer after they submit feedback — policy-safe.",
      },
    ],
  },
  wifi: {
    label: "WiFi",
    description: "Connect to your WiFi without typing the password",
    isStatic: true,
    fields: [
      { key: "ssid", label: "Network name (SSID)", input: "text", required: true },
      { key: "password", label: "Password", input: "text" },
      {
        key: "encryption",
        label: "Security",
        input: "select",
        required: true,
        options: [
          { value: "WPA", label: "WPA / WPA2 / WPA3" },
          { value: "WEP", label: "WEP" },
          { value: "nopass", label: "Open (no password)" },
        ],
      },
    ],
  },
  vcard: {
    label: "Contact Card",
    description: "Save your contact details in one tap",
    isStatic: true,
    fields: [
      { key: "firstName", label: "First name", input: "text", required: true },
      { key: "lastName", label: "Last name", input: "text" },
      { key: "phone", label: "Phone", input: "tel" },
      { key: "email", label: "Email", input: "email" },
      { key: "org", label: "Company", input: "text" },
      { key: "title", label: "Job title", input: "text" },
      { key: "website", label: "Website", input: "url" },
    ],
  },
};

export type QrTypeKey = keyof typeof QR_TYPES;

const cleanPhone = (raw: string) => raw.replace(/[^\d+]/g, "");

/** Accepts "example.com" as typed and returns a full link, or null. */
export function toUrl(raw: string | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v || /\s/.test(v)) return null;
  const full = /^https?:\/\//i.test(v) ? v : /^[a-z][a-z0-9+.-]*:/i.test(v) ? "" : `https://${v}`;
  try {
    const u = new URL(full);
    return u.hostname.includes(".") ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Keeps only this type's fields, trimmed, and completes links typed without
 *  https:// so "myshop.com" works. */
export function cleanPayload(type: string, raw: unknown): Record<string, string> {
  const input = (raw ?? {}) as Record<string, unknown>;
  const payload: Record<string, string> = {};
  for (const field of QR_TYPES[type]?.fields ?? []) {
    const v = input[field.key];
    if (typeof v !== "string" || !v.trim()) continue;
    const text = v.trim();
    payload[field.key] =
      field.input === "url" && !/^(https?:\/\/|\/)/i.test(text) ? (toUrl(text) ?? text) : text;
  }
  return payload;
}

const mapsUrl = (place: string) =>
  /^https?:\/\//i.test(place)
    ? place
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

export type PageLink = {
  kind: "menu" | "booking" | "whatsapp" | "phone" | "map" | "review" | "instagram" | "website" | "email" | "link";
  label: string;
  href: string;
};

/** The buttons on a links page, in the order customers usually want them. */
export function pageLinks(p: Record<string, string>): PageLink[] {
  const out: PageLink[] = [];
  const add = (kind: PageLink["kind"], label: string, href: string | undefined) => {
    if (href) out.push({ kind, label, href });
  };
  add("menu", "Menu and prices", p.menuUrl);
  if (p.link1Url) add("link", p.link1Label || "Open link", p.link1Url);
  if (p.link2Url) add("link", p.link2Label || "Open link", p.link2Url);
  add("booking", "Book", p.booking);
  if (p.whatsapp) add("whatsapp", "WhatsApp us", `https://wa.me/${p.whatsapp.replace(/\D/g, "")}`);
  if (p.phone) add("phone", `Call ${p.phone}`, `tel:${cleanPhone(p.phone)}`);
  if (p.map) add("map", "Get directions", mapsUrl(p.map));
  add("review", "Review us on Google", p.review);
  if (p.instagram) {
    const user = p.instagram.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");
    add("instagram", `@${user} on Instagram`, `https://www.instagram.com/${encodeURIComponent(user)}/`);
  }
  add("website", "Website", p.website);
  if (p.email) add("email", p.email, `mailto:${p.email}`);
  return out;
}

/** Destination URL a dynamic QR redirects to. Returns null for static types. */
export function buildDestination(
  type: string,
  payload: Record<string, string>
): string | null {
  switch (type) {
    case "website":
      return payload.url;
    case "whatsapp": {
      const digits = cleanPhone(payload.phone).replace(/^\+/, "");
      const text = payload.message
        ? `?text=${encodeURIComponent(payload.message)}`
        : "";
      return `https://wa.me/${digits}${text}`;
    }
    case "phone":
      return `tel:${cleanPhone(payload.phone)}`;
    case "email": {
      const params = new URLSearchParams();
      if (payload.subject) params.set("subject", payload.subject);
      if (payload.body) params.set("body", payload.body);
      const qs = params.toString();
      return `mailto:${payload.email}${qs ? `?${qs}` : ""}`;
    }
    case "sms": {
      const body = payload.message
        ? `?body=${encodeURIComponent(payload.message)}`
        : "";
      return `sms:${cleanPhone(payload.phone)}${body}`;
    }
    case "upi": {
      // Not URLSearchParams: it writes spaces as "+", which UPI apps show as is.
      const enc = (v: string) => encodeURIComponent(v).replace(/%40/g, "@");
      const parts = [`pa=${enc(payload.pa)}`, `pn=${enc(payload.pn)}`, "cu=INR"];
      if (payload.am) parts.push(`am=${enc(payload.am)}`);
      if (payload.tn) parts.push(`tn=${enc(payload.tn)}`);
      return `upi://pay?${parts.join("&")}`;
    }
    case "app":
      return payload.other || payload.android || payload.ios;
    case "location":
      return mapsUrl(payload.place);
    case "pdf":
    case "image":
      return payload.fileUrl;
    default:
      return null;
  }
}

const escapeWifi = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
const escapeVcard = (s: string) => s.replace(/([\\,;])/g, "\\$1");

/** Raw content encoded into the QR image for static types. */
export function buildStaticContent(
  type: string,
  payload: Record<string, string>
): string | null {
  switch (type) {
    case "wifi": {
      const enc = payload.encryption === "nopass" ? "nopass" : payload.encryption;
      const pass =
        enc === "nopass" ? "" : `P:${escapeWifi(payload.password ?? "")};`;
      return `WIFI:T:${enc};S:${escapeWifi(payload.ssid)};${pass};`;
    }
    case "upi":
      return payload.pa && payload.pn ? buildDestination("upi", payload) : null;
    case "vcard": {
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVcard(payload.lastName ?? "")};${escapeVcard(payload.firstName)};;;`,
        `FN:${escapeVcard([payload.firstName, payload.lastName].filter(Boolean).join(" "))}`,
      ];
      if (payload.org) lines.push(`ORG:${escapeVcard(payload.org)}`);
      if (payload.title) lines.push(`TITLE:${escapeVcard(payload.title)}`);
      if (payload.phone) lines.push(`TEL;TYPE=CELL:${payload.phone}`);
      if (payload.email) lines.push(`EMAIL:${payload.email}`);
      if (payload.website) lines.push(`URL:${payload.website}`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    default:
      return null;
  }
}

/** Validate payload for a type. Returns an error message or null if valid. */
export function validatePayload(
  type: string,
  payload: Record<string, string>
): string | null {
  const def = QR_TYPES[type];
  if (!def) return "Unknown QR type";
  for (const field of def.fields) {
    const value = (payload[field.key] ?? "").trim();
    if (field.required && !value) return `${field.label} is required`;
    if (value && (field.input === "url" || field.input === "file")) {
      if (!/^(https?:\/\/|\/)/i.test(value)) {
        return `${field.label} must be a valid URL`;
      }
    }
    if (value && field.input === "email" && !/^\S+@\S+\.\S+$/.test(value)) {
      return `${field.label} must be a valid email`;
    }
  }
  if (type === "app" && !payload.ios && !payload.android) {
    return "Add an App Store link or a Google Play link";
  }
  if (type === "page" && !pageLinks(payload).length) {
    return "Add at least one button, such as a phone number or a menu";
  }
  if (type === "upi" && payload.am && !/^\d+(\.\d{1,2})?$/.test(payload.am)) {
    return "Amount must be a number";
  }
  return null;
}
