import Link from "next/link";
import Logo from "@/components/site/Logo";

/** Shared frame for the standalone auth screens (forgot, reset, verify) so they
 *  match the login and signup pages. */
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-mint flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <Logo />
        </Link>

        <div className="card p-6 sm:p-8">
          <h1 className="sign-type text-2xl mb-1">{title}</h1>
          {subtitle && <p className="text-gray-600 mb-6">{subtitle}</p>}
          {children}
        </div>

        {footer && <p className="text-center text-gray-600 mt-6">{footer}</p>}
      </div>
    </div>
  );
}
