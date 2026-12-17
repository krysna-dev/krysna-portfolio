import { ImageResponse } from "next/og";

export const alt = "KRYSNA — Krishna Bala Shrestha, Data, QA, AI and UI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#0B0F10",
          color: "#F3F4F1",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ color: "#10B981", fontSize: 24, letterSpacing: 8, fontWeight: 700 }}>
          KRYSNA
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 62, fontWeight: 700, letterSpacing: -2 }}>
            Krishna Bala Shrestha
          </div>
          <div style={{ color: "#10B981", fontSize: 30, letterSpacing: 2 }}>
            DATA · QA · AI · UI
          </div>
        </div>
        <div style={{ color: "#A7B0AD", fontSize: 22 }}>
          Kathmandu, Nepal · Portfolio
        </div>
      </div>
    ),
    size
  );
}
