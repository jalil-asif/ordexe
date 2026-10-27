import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The link preview for the marketing pages, rendered once at build time.
// A route handler rather than an opengraph-image file: that convention
// would also apply to every store page below the root segment.
export const dynamic = "force-static";

const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export async function GET() {
  const logo = await readFile(
    join(process.cwd(), "public/images/logo/logo.svg"),
    "utf8",
  );
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(180deg, #e8f0fd 0%, #ffffff 70%)",
          color: "#1c2b33",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={64} height={64} alt="" />
          <span style={{ fontSize: 44, fontWeight: 600 }}>Ordexe</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.1 }}>
            Your online store, with orders on WhatsApp.
          </span>
          <span style={{ fontSize: 32, color: "#4b5b66" }}>
            Free to start · No commissions · Ready in minutes
          </span>
        </div>
        <span style={{ fontSize: 28, color: "#0064e0", fontWeight: 600 }}>
          ordexe.app
        </span>
      </div>
    ),
    OG_IMAGE_SIZE,
  );
}
