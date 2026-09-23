"use client";

/* Last resort: only rendered when the root layout itself throws, so it has to
   supply its own <html> and <body> and cannot rely on the site fonts or theme. */

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fbfaf7",
          color: "#151310",
          fontFamily: "Inter Tight, Inter, system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: "34rem" }}>
          <p
            style={{
              margin: 0,
              fontSize: "11px",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              opacity: 0.55,
            }}
          >
            ColorMind.space
          </p>
          <h1
            style={{
              margin: "20px 0 0",
              fontSize: "2rem",
              fontWeight: 400,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            The page could not load.
          </h1>
          <p style={{ margin: "16px 0 0", fontSize: "15px", lineHeight: 1.8, opacity: 0.7 }}>
            {error?.message || "An unexpected error stopped the app from rendering."}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "28px",
              padding: "12px 22px",
              borderRadius: "999px",
              border: 0,
              cursor: "pointer",
              background: "#151310",
              color: "#f6f3ee",
              fontSize: "11px",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
