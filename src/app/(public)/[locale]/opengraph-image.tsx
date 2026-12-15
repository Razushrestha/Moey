import { ImageResponse } from "next/og";

export const alt = "Association Moey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const line =
    locale === "en"
      ? "Elephant sanctuary — Sauraha, Nepal"
      : "Sanctuaire pour éléphants — Sauraha, Népal";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "#1f3d32",
          color: "#f6f1e7",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 600 }}>Association Moey</div>
        <div style={{ fontSize: 32, marginTop: 16 }}>{line}</div>
      </div>
    ),
    { ...size },
  );
}
