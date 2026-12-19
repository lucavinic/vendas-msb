import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#9a3f2b",
        }}
      >
        <svg width="150" height="150" viewBox="0 0 64 64">
          <path d="M21 35h22l-2.6 12.6a3 3 0 0 1-2.9 2.4H26.5a3 3 0 0 1-2.9-2.4z" fill="#fff" />
          <path d="M18 34a14 14 0 0 1 28 0z" fill="#fbe3c0" />
          <circle cx="32" cy="17" r="3.4" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
