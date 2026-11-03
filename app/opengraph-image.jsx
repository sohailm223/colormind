import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "PixHolm — Creative Image & Design Tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#181e14",
          color: "#f6f3ee",
          padding: "60px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#7c9367",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: "bold",
                color: "#181e14",
              }}
            >
              P
            </div>
            <span style={{ fontSize: "32px", fontWeight: "bold", letterSpacing: "-0.02em" }}>
              PixHolm
            </span>
          </div>
          <div
            style={{
              padding: "8px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.2)",
              fontSize: "18px",
              color: "#a3b591",
            }}
          >
            Free Browser Tools · No Signup
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: "56px", fontWeight: "bold", lineHeight: 1.15, letterSpacing: "-0.03em" }}>
            Creative Image & Design Tools,
            <span style={{ color: "#a3b591", display: "block" }}>All in One Place.</span>
          </div>
          <p style={{ fontSize: "24px", color: "rgba(246,243,238,0.75)", margin: 0, maxWidth: "900px" }}>
            Fast, private image optimization, format conversion, responsive resizing, color palette generation, and CSS gradients.
          </p>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          {["Image Optimizer", "Image Converter", "Color Palette Generator", "Image Resizer"].map((tool) => (
            <div
              key={tool}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                backgroundColor: "rgba(255,255,255,0.08)",
                fontSize: "18px",
                fontWeight: "600",
                color: "#f6f3ee",
              }}
            >
              {tool}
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
