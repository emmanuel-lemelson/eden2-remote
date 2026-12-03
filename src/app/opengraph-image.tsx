import { readFileSync } from "fs";
import path from "path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image() {
  const imageBuffer = readFileSync(
    path.join(process.cwd(), "public", "opengraph-image.png"),
  );
  const dataUri = `data:image/png;base64,${imageBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
        }}
      >
        <img
          src={dataUri}
          alt="Eden: The Lemelson Estate aerial sunset view in Stowe, Vermont"
          width={size.width}
          height={size.height}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}


