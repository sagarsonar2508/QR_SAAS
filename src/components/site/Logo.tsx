/** The corner square of a QR code, rounded off. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1f7556" />
      <rect x="8" y="8" width="16" height="16" rx="4.5" fill="none" stroke="#fff" strokeWidth="3" />
      <rect x="13.25" y="13.25" width="5.5" height="5.5" rx="1.75" fill="#fff" />
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="sign-type text-xl">QRVeda</span>
    </span>
  );
}
