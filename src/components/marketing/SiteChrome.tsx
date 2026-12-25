import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import Logo from "@/components/site/Logo";
import { TOOLS } from "@/lib/marketing/tools-content";
import { USES } from "@/lib/marketing/uses-content";

const NAV = [
  { href: "/tools", label: "Free makers" },
  { href: "/uses", label: "Uses" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Guides" },
];

/** Header for every public page. */
export async function SiteHeader() {
  const user = await getSessionUser();
  const account = user
    ? { href: "/dashboard", label: "My codes" }
    : { href: "/signup", label: "Sign up free" };
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="QRVeda home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-sm font-semibold">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hidden underline-offset-4 hover:underline md:block">
              {n.label}
            </Link>
          ))}
          {!user && (
            <Link href="/login" className="hidden underline-offset-4 hover:underline sm:block">
              Log in
            </Link>
          )}
          <Link href={account.href} className="bg-ink px-3.5 py-2 text-white hover:bg-black">
            {account.label}
          </Link>
          <details className="group relative md:hidden">
            <summary className="cursor-pointer list-none py-2 underline underline-offset-4 [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <div className="absolute right-0 top-full mt-2 w-48 border-2 border-ink bg-white">
              {[...NAV, ...(user ? [] : [{ href: "/login", label: "Log in" }])].map((n) => (
                <Link key={n.href} href={n.href} className="block px-4 py-3 not-first:border-t not-first:border-[#d9d6c8] hover:bg-sign">
                  {n.label}
                </Link>
              ))}
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="mb-3 font-bold text-sign">{title}</p>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="underline-offset-4 hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 text-sm lg:grid-cols-4">
          <Column title="Free makers" links={TOOLS.map((t) => ({ href: `/tools/${t.slug}`, label: t.name }))} />
          <Column title="Uses" links={USES.map((u) => ({ href: `/uses/${u.slug}`, label: u.name }))} />
          <Column
            title="Learn"
            links={[
              { href: "/blog/do-qr-codes-expire", label: "Do QR codes expire?" },
              { href: "/docs/dynamic-vs-static", label: "Fixed or editable?" },
              { href: "/docs", label: "Help pages" },
              { href: "/blog", label: "All guides" },
            ]}
          />
          {/* Payment providers check that these are reachable from the site, not
              just that the URLs exist. Keep them linked here. */}
          <Column
            title="QRVeda"
            links={[
              { href: "/pricing", label: "Pricing" },
              { href: "/contact", label: "Contact" },
              { href: "/terms", label: "Terms" },
              { href: "/privacy", label: "Privacy" },
              { href: "/refund", label: "Refunds" },
            ]}
          />
        </div>
        <p className="mt-10 text-sm text-[#bdb9a8]">© {new Date().getFullYear()} QRVeda. Made in Mumbai.</p>
      </div>
    </footer>
  );
}
