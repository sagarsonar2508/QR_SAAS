import { buildDestination, buildStaticContent, toUrl, type FieldDef } from "./qr-types";

// The public QR maker. Shared by server pages and the client component.

export type MakerKey = "link" | "review" | "whatsapp" | "instagram" | "wifi" | "upi" | "contact";

type Payload = Record<string, string>;

export type MakerDef = {
  label: string;
  /** Words printed under the code. */
  caption: string;
  fields: FieldDef[];
  /** What the code holds, or null while the form is incomplete. */
  content: (p: Payload) => string | null;
  /** The same thing as an editable code, for types that can change later. */
  editable?: (p: Payload) => { type: string; name: string; payload: Payload };
};

const has = (p: Payload, ...keys: string[]) => keys.every((k) => p[k]?.trim());
const digits = (s: string | undefined) => (s ?? "").replace(/\D/g, "");
const instagramUrl = (p: Payload) => {
  const user = (p.user ?? "").trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");
  return /^[\w.]{1,30}$/.test(user) ? `https://www.instagram.com/${user}/` : null;
};

export const MAKERS: Record<MakerKey, MakerDef> = {
  link: {
    label: "Link",
    caption: "Scan me",
    fields: [{ key: "url", label: "Your link", input: "text", required: true, placeholder: "yourshop.com/menu" }],
    content: (p) => toUrl(p.url),
    editable: (p) => ({ type: "website", name: "My link", payload: { url: toUrl(p.url) ?? "" } }),
  },
  review: {
    label: "Google review",
    caption: "Review us on Google",
    fields: [
      {
        key: "url",
        label: "Your Google review link",
        input: "text",
        required: true,
        placeholder: "g.page/r/…/review",
        hint: "In your Google Business Profile, press “Ask for reviews” and copy the link.",
      },
    ],
    content: (p) => toUrl(p.url),
    editable: (p) => ({ type: "website", name: "Google reviews", payload: { url: toUrl(p.url) ?? "" } }),
  },
  whatsapp: {
    label: "WhatsApp",
    caption: "Chat on WhatsApp",
    fields: [
      { key: "phone", label: "WhatsApp number with country code", input: "tel", required: true, placeholder: "+91 98765 43210" },
      { key: "message", label: "First message, already typed (optional)", input: "text", placeholder: "Hi, I saw your poster" },
    ],
    content: (p) => (digits(p.phone).length >= 8 ? buildDestination("whatsapp", { ...p, message: p.message ?? "" }) : null),
    editable: (p) => ({ type: "whatsapp", name: "WhatsApp chat", payload: p }),
  },
  instagram: {
    label: "Instagram",
    caption: "Follow us on Instagram",
    fields: [{ key: "user", label: "Instagram username", input: "text", required: true, placeholder: "@yourshop" }],
    content: instagramUrl,
    editable: (p) => ({ type: "website", name: "Instagram", payload: { url: instagramUrl(p) ?? "" } }),
  },
  wifi: {
    label: "WiFi",
    caption: "Free WiFi",
    fields: [
      { key: "ssid", label: "Network name", input: "text", required: true, placeholder: "Cafe Guest" },
      { key: "password", label: "Password (leave empty if there is none)", input: "text" },
    ],
    content: (p) =>
      has(p, "ssid") ? buildStaticContent("wifi", { ...p, encryption: p.password ? "WPA" : "nopass" }) : null,
  },
  upi: {
    label: "UPI payment",
    caption: "Scan to pay",
    fields: [
      { key: "pa", label: "UPI ID", input: "text", required: true, placeholder: "yourshop@okhdfcbank" },
      { key: "pn", label: "Name shown to the customer", input: "text", required: true, placeholder: "Your Shop" },
      { key: "am", label: "Fixed amount in ₹ (optional)", input: "text", placeholder: "199" },
    ],
    content: (p) =>
      has(p, "pa", "pn") && /^[\w.-]{2,}@[\w.-]{2,}$/.test(p.pa.trim()) && (!p.am || /^\d+(\.\d{1,2})?$/.test(p.am.trim()))
        ? buildStaticContent("upi", { pa: p.pa.trim(), pn: p.pn.trim(), am: (p.am ?? "").trim() })
        : null,
  },
  contact: {
    label: "Contact card",
    caption: "Save my contact",
    fields: [
      { key: "firstName", label: "First name", input: "text", required: true },
      { key: "lastName", label: "Last name", input: "text" },
      { key: "phone", label: "Phone", input: "tel" },
      { key: "email", label: "Email", input: "email" },
      { key: "org", label: "Company", input: "text" },
    ],
    content: (p) => (has(p, "firstName") ? buildStaticContent("vcard", p) : null),
  },
};
