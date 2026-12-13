import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const MARK_STROKES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28">
  <path d="M11 6.5v15M17 6.5v8.5M6.5 11h15M6.5 17h8.5" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="19.6" cy="19.6" r="2.3" fill="#ffffff"/>
</svg>`;

const ACCENT = "#3355ff";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: ACCENT,
      }}
    >
      <img
        src={`data:image/svg+xml,${encodeURIComponent(MARK_STROKES)}`}
        width={180}
        height={180}
        alt=""
      />
    </div>,
    size,
  );
}
