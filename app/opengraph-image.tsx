import { ImageResponse } from "next/og";
import { renderQrSvg } from "@/lib/qr-render";

export const alt = "QRVeda. Print the QR code once. Change the link any time.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const qr = `data:image/svg+xml;base64,${Buffer.from(
    renderQrSvg("https://qrveda.com", { fg: "#1f2d27", shape: "rounded", size: 360 })
  ).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#e6f3ec", color: "#1f2d27", padding: 72, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#1f7556" }}>QRVeda</div>
          <div style={{ display: "flex", fontSize: 74, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2, marginTop: 28 }}>
            Print the QR code once. Change the link any time.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", background: "#fff", width: 380, borderRadius: 40, overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={qr} width={380} height={380} />
          <div style={{ display: "flex", justifyContent: "center", background: "#1f7556", color: "#fff", fontSize: 34, fontWeight: 700, padding: 18 }}>
            Scan me
          </div>
        </div>
      </div>
    ),
    size
  );
}
