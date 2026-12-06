import { ImageResponse } from "next/og";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#17233b",
          color: "#fafaf8",
          fontSize: 230,
          fontWeight: 600,
          fontFamily: "serif",
          letterSpacing: "0.01em",
        }}
      >
        UG
      </div>
    ),
    { width: 512, height: 512 }
  );
}
