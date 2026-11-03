import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Color Palette Generator — PixHolm";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const swatches = ["#4F46E5", "#7C3AED", "#EC4899", "#F97316", "#FBBF24"];

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#151310",
          color: "#f6f3ee",
          fontFamily: "sans-serif",
          padding: "50px 70px",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "28px", fontWeight: "bold" }}>PixHolm</span>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "24px" }}>/</span>
            <span style={{ fontSize: "24px", color: "#a3b591" }}>Color Tools</span>
          </div>
          <div style={{ fontSize: "18px", color: "rgba(255,255,255,0.6)" }}>
            Press Spacebar to Generate
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ fontSize: "52px", fontWeight: "bold", letterSpacing: "-0.03em" }}>
            Color Palette Generator
          </div>
          <div style={{ fontSize: "22px", color: "rgba(246,243,238,0.75)" }}>
            Create, lock, and export WCAG-compliant color schemes for websites & branding.
          </div>
        </div>

        {/* Palette Swatches Bar */}
        <div
          style={{
            display: "flex",
            height: "140px",
            width: "100%",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
          }}
        >
          {swatches.map((hex) => (
            <div
              key={hex}
              style={{
                flex: 1,
                backgroundColor: hex,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "16px",
              }}
            >
              <span
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#ffffff",
                  textShadow: "0 2px 4px rgba(0,0,0,0.6)",
                }}
              >
                {hex}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
