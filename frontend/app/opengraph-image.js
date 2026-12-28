import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "DevReview — Showcase Projects & Get Real Developer Feedback";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #06151C 0%, #0D2833 55%, #0D7A82 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          color: "#EAF6FA",
          padding: "60px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              width: "88px",
              height: "88px",
              borderRadius: "22px",
              background: "linear-gradient(135deg, #0D2833 0%, #051319 100%)",
              border: "2px solid rgba(46, 216, 195, 0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="64" height="64" viewBox="0 0 256 256" fill="none">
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
          <span
            style={{
              fontSize: "58px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              color: "#EAF6FA",
            }}
          >
            Dev<span style={{ color: "#2ED8C3" }}>Review</span>
          </span>
        </div>
        <p
          style={{
            fontSize: "26px",
            color: "#B9DCE5",
            textAlign: "center",
            maxWidth: "820px",
            lineHeight: 1.4,
            margin: 0,
          }}
        >
          Showcase your projects. Get honest feedback from developers.
        </p>
      </div>
    ),
    {
      ...size,
    }
  );
}
