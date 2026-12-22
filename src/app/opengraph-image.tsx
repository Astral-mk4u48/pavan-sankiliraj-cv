import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/data/portfolio";

export const alt = `${SITE_CONFIG.name} — Hardware-Software Builder & Systems Engineer`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const fontsDir = join(process.cwd(), "public", "fonts");
  const [urbanistBold, urbanistRegular, monoMedium] = await Promise.all([
    readFile(join(fontsDir, "urbanist-700.woff")),
    readFile(join(fontsDir, "urbanist-400.woff")),
    readFile(join(fontsDir, "jetbrains-mono-500.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#E6E5E0",
          padding: "72px 80px",
          borderTop: "10px solid #D92338",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            color: "#52545C",
          }}
        >
          <span>pavan-sankiliraj.cv</span>
          <span>{SITE_CONFIG.location}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontFamily: "Urbanist",
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: "-0.04em",
              lineHeight: 1.0,
              color: "#111214",
            }}
          >
            {SITE_CONFIG.name.toUpperCase()}
          </div>
          <div
            style={{
              fontFamily: "Urbanist",
              fontSize: 28,
              fontWeight: 400,
              lineHeight: 1.4,
              color: "#52545C",
              maxWidth: 920,
            }}
          >
            {SITE_CONFIG.bio}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #CFCBC2",
            paddingTop: 28,
            fontFamily: "JetBrains Mono",
            fontSize: 20,
            color: "#D92338",
          }}
        >
          <span>{SITE_CONFIG.email}</span>
          <span style={{ color: "#52545C" }}>{SITE_CONFIG.handle}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Urbanist",
          data: urbanistBold,
          weight: 700,
          style: "normal",
        },
        {
          name: "Urbanist",
          data: urbanistRegular,
          weight: 400,
          style: "normal",
        },
        {
          name: "JetBrains Mono",
          data: monoMedium,
          weight: 500,
          style: "normal",
        },
      ],
    },
  );
}
