import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "PixHolm Image Converter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background: "linear-gradient(135deg, #f8f2df 0%, #e8efd9 52%, #dcece7 100%)",
          color: "#182116",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#4b6544" }}>
          PixHolm
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 72, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>
            Image Converter
          </div>
          <div style={{ fontSize: 30, color: "#465343" }}>
            Convert HEIC, JPG, PNG, WebP and more — free in your browser.
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 22, fontWeight: 600 }}>
          {["Batch conversion", "Quality controls", "No signup"].map((item) => (
            <div
              key={item}
              style={{
                display: "flex",
                padding: "14px 20px",
                borderRadius: 16,
                background: "rgba(255,255,255,0.72)",
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
