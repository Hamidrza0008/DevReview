import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = {
  width: 180,
  height: 180,
};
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
          background: "linear-gradient(135deg, #0D2833 0%, #051319 100%)",
          borderRadius: "40px",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 256 256" fill="none">
          <path
            d="M 68 62 L 86 80 L 38 128 L 86 176 L 68 194 L 2 128 Z"
            fill="#2ED8C3"
          />
          <path
            d="M 188 62 L 254 128 L 188 194 L 170 176 L 218 128 L 170 80 Z"
            fill="#2ED8C3"
          />
          <polygon
            points="128,74 142,106 178,110 151,134 158,170 128,152 98,170 105,134 78,110 114,106"
            fill="#F0B443"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
