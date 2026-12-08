import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS home-screen icon: the GymZ mark on a full-bleed square (iOS rounds the corners).
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#2357e8" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="3" />
          <path d="M32 10A22 22 0 0 1 54 32" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <g fill="#fff">
          <rect x="23" y="25" width="18" height="4" rx="2" />
          <rect x="16.5" y="20" width="4.5" height="14" rx="2.25" />
          <rect x="21.5" y="22.5" width="3" height="9" rx="1.5" />
          <rect x="43" y="20" width="4.5" height="14" rx="2.25" />
          <rect x="39.5" y="22.5" width="3" height="9" rx="1.5" />
          <rect x="25" y="42" width="3.5" height="4" rx="1" fillOpacity=".55" />
          <rect x="30.25" y="39" width="3.5" height="7" rx="1" fillOpacity=".8" />
          <rect x="35.5" y="36" width="3.5" height="10" rx="1" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
