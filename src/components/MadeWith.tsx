/** Shown on hosted pages of free accounts. Paid plans don't have it. */
export default function MadeWith() {
  return (
    <p className="mt-8 text-center text-sm text-gray-600">
      <a href="/?ref=hosted" className="underline underline-offset-4">
        Made with QRVeda. Make a QR code free
      </a>
    </p>
  );
}
