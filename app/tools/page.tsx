import type { Metadata } from "next";
import { TOOLS } from "@/lib/marketing/tools-content";
import { typeLook } from "@/components/site/looks";
import { LinkCards, SitePage } from "@/components/site/parts";

export const metadata: Metadata = {
  title: "Free QR code makers, no account needed",
  description:
    "Free QR code makers for links, Google reviews, WhatsApp, WiFi, UPI payments, Instagram and contact cards. No account, no watermark, no expiry.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <SitePage>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
        <h1 className="sign-type text-3xl sm:text-5xl">Free QR code makers</h1>
        <p className="mb-8 mt-3 max-w-xl text-lg text-gray-600">No account, no watermark, no expiry. Pick what the code should open.</p>
        <LinkCards
          items={TOOLS.map((t) => ({ href: `/tools/${t.slug}`, title: t.name, text: t.intro, ...typeLook(t.maker) }))}
        />
      </div>
    </SitePage>
  );
}
