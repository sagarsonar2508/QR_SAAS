/** What a person wants a code to do, in their words. Several goals can share one
 *  code type: a Google review code is a website code with a clearer question. */
export type Goal = { type: string; goal: string; line: string; hint?: string };

export const GOALS: Record<string, Goal> = {
  website: { type: "website", goal: "Open my website or a link", line: "Any web page, video or form" },
  pdf: { type: "pdf", goal: "Show my menu or price list", line: "Upload a PDF or a photo" },
  page: { type: "page", goal: "Show everything about my business", line: "We make a page for you. No website needed" },
  review: {
    type: "website",
    goal: "Get Google reviews",
    line: "Opens your Google review page",
    hint: "Open your Google Business Profile, press “Ask for reviews” and copy the link.",
  },
  feedback: { type: "feedback", goal: "Ask how we did", line: "Stars and comments only you can see" },
  whatsapp: { type: "whatsapp", goal: "Chat on WhatsApp", line: "Opens a chat with you" },
  phone: { type: "phone", goal: "Call me", line: "Dials your number" },
  location: { type: "location", goal: "Find us on the map", line: "Opens directions to your address" },
  wifi: { type: "wifi", goal: "Join my WiFi", line: "No typing the password" },
  vcard: { type: "vcard", goal: "Save my contact", line: "Adds you to their phone book" },
  email: { type: "email", goal: "Send me an email", line: "Opens an email to you" },
  sms: { type: "sms", goal: "Send me a text message", line: "Opens a text to you" },
  app: { type: "app", goal: "Get my app", line: "The right store for iPhone and Android" },
  upi: { type: "upi", goal: "Pay me with UPI", line: "Opens any UPI app" },
};
