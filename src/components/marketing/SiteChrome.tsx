import Link from "next/link";
import { Menu } from "lucide-react";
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
    <header className="sticky top-0 z-30 bg-white/95 shadow-soft backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="QRVeda home" className="flex">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 font-bold sm:gap-6">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hidden hover:text-brand-700 md:block">
              {n.label}
            </Link>
          ))}
          {!user && (
            <Link href="/login" className="hidden hover:text-brand-700 sm:block">
              Log in
            </Link>
          )}
          <Link href={account.href} className="btn btn-sm">
            {account.label}
          </Link>
          <details className="group relative md:hidden">
            <summary aria-label="Menu" className="cursor-pointer list-none rounded-xl p-2 hover:bg-mint [&::-webkit-details-marker]:hidden">
              <Menu aria-hidden="true" className="h-6 w-6" />
            </summary>
            <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl bg-white p-2 shadow-lift">
              {[...NAV, ...(user ? [] : [{ href: "/login", label: "Log in" }])].map((n) => (
                <Link key={n.href} href={n.href} className="block rounded-xl px-4 py-3 hover:bg-mint">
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
      <p className="mb-3 font-bold text-brand-800">{title}</p>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-gray-600 hover:text-brand-700 hover:underline">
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
    <footer className="mt-8 bg-mint">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 text-base lg:grid-cols-4">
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
        <p className="mt-10 text-sm text-gray-600">© {new Date().getFullYear()} QRVeda</p>
      </div>
    </footer>
  );
}
