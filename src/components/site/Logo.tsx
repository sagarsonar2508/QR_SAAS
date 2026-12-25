/** The corner square of a QR code, sitting on sign yellow. */
export function LogoMark({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect width="28" height="28" fill="#FFD400" />
      <path fillRule="evenodd" fill="#161613" d="M5 5h18v18H5zM8 8v12h12V8z" />
      <rect x="11" y="11" width="6" height="6" fill="#161613" />
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="sign-type text-xl">QRVeda</span>
    </span>
  );
}
