import type { Metadata } from "next";
import Link from "next/link";
import { TOOLS } from "@/lib/marketing/tools-content";
import { SitePage } from "@/components/site/parts";

export const metadata: Metadata = {
  title: "Free QR code makers, no account needed",
  description:
    "Free QR code makers for links, Google reviews, WhatsApp, WiFi, UPI payments, Instagram and contact cards. No account, no watermark, no expiry.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <SitePage>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <h1 className="sign-type text-4xl sm:text-5xl">Free QR code makers</h1>
        <p className="mt-4 max-w-xl text-lg">No account, no watermark, no expiry. Pick what the code should open.</p>
        <ul className="mt-8 border-t-2 border-ink">
          {TOOLS.map((t) => (
            <li key={t.slug} className="border-b border-[#d9d6c8]">
              <Link href={`/tools/${t.slug}`} className="block py-4 hover:bg-sign">
                <span className="block text-xl font-bold">{t.name}</span>
                <span className="text-[#44423a]">{t.intro}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SitePage>
  );
}
