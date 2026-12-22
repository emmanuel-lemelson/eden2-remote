/**
 * Makes the finished pictures of the 3D model that old phones show (public/images/eden-3d).
 * Run it again after changing how the model looks:
 *   1. npm run dev
 *   2. node scripts/make-eden-stills.js
 *   3. Open http://localhost:3000/eden-stills in a desktop browser and wait until it says "Done".
 * It adds that page while it runs and removes it afterwards.
 */
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const pageFolder = path.join(root, "src/app/eden-stills");
const pictures = path.join(root, "public/images/eden-3d");
const VIEWS = ["front", "ponds", "terrace"];
const SHAPES = { tall: [864, 1152], wide: [1920, 1080] };
const RENDERS = 240;

const page = `"use client";
import { useEffect, useState } from "react";
import { createEdenScene, type Viewpoint } from "@/lib/eden3d/scene";

export default function Page() {
  const [message, setMessage] = useState("Working");
  useEffect(() => {
    let stopped = false;
    // Keeps going when the tab is in the background.
    window.requestAnimationFrame = (run) => window.setTimeout(() => run(performance.now()), 1);
    const shoot = (from: Viewpoint, shape: string, width: number, height: number) =>
      new Promise<void>(async (resolve, reject) => {
        const canvas = document.createElement("canvas");
        canvas.style.cssText = \`position:fixed;left:0;top:0;width:\${width / devicePixelRatio}px;height:\${height / devicePixelRatio}px\`;
        document.body.append(canvas);
        const scene = await createEdenScene(canvas, {
          still: true,
          studio: { from, renders: ${RENDERS} },
          onLost: () => reject(new Error("The graphics chip gave up")),
          onReady: () => canvas.toBlob(async (blob) => {
            const query = new URLSearchParams({ from, shape, spots: JSON.stringify(scene!.spots()) });
            await fetch("http://localhost:3199/?" + query, { method: "POST", body: blob });
            scene!.dispose();
            canvas.remove();
            resolve();
          }, "image/png"),
        });
        if (!scene) return reject(new Error("No WebGL2"));
        scene.setRunning(true);
      });
    (async () => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (stopped) return;
      for (const from of ${JSON.stringify(VIEWS)} as Viewpoint[]) {
        for (const [shape, [width, height]] of Object.entries(${JSON.stringify(SHAPES)})) await shoot(from, shape, width, height);
      }
      setMessage("Done");
      await fetch("http://localhost:3199/", { method: "DELETE" });
    })().catch((error) => setMessage(String(error)));
    return () => { stopped = true; };
  }, []);
  return <p id="eden-stills" style={{ position: "fixed", bottom: 0, zIndex: 9, background: "white" }}>{message}</p>;
}
`;

const cleanUp = () => fs.rmSync(pageFolder, { recursive: true, force: true });
const spots = {};

const server = http.createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
  response.setHeader("Access-Control-Allow-Methods", "POST, DELETE");
  response.setHeader("Access-Control-Allow-Headers", "content-type");
  if (request.method === "POST") {
    const query = new URL(request.url, "http://localhost").searchParams;
    const from = query.get("from");
    const shape = query.get("shape");
    if (!VIEWS.includes(from) || !SHAPES[shape]) return response.writeHead(400).end();
    const parts = [];
    for await (const part of request) parts.push(part);
    const picture = sharp(Buffer.concat(parts)).resize(...SHAPES[shape]).removeAlpha();
    const file = path.join(pictures, `${from}-${shape}`);
    await picture.clone().avif({ quality: 52, effort: 6 }).toFile(`${file}.avif`);
    await picture.clone().webp({ quality: 74, effort: 6 }).toFile(`${file}.webp`);
    // The house hides every lamp from the terrace.
    (spots[from] ??= {})[shape] = (from === "terrace" ? [] : JSON.parse(query.get("spots"))).map((spot) => spot.map((n) => Number(n.toFixed(4))));
    console.log("Saved", from, shape);
  }
  response.end();
  if (request.method === "DELETE") {
    fs.writeFileSync(path.join(root, "src/data/eden-stills.ts"), `/** Made by scripts/make-eden-stills.js: where the lamps are in each picture (across, down, size). */
export const EDEN_STILLS_VERSION = "${Date.now().toString(36)}";
export const EDEN_STILLS: Record<string, Record<"tall" | "wide", number[][]>> = ${JSON.stringify(spots, null, 2).replace(/\[\s+([-\d.]+),\s+([-\d.]+),\s+([-\d.]+)\s+\]/g, "[$1, $2, $3]")};
`);
    cleanUp();
    server.close();
    server.closeAllConnections();
  }
});

fs.mkdirSync(pageFolder, { recursive: true });
fs.mkdirSync(pictures, { recursive: true });
fs.writeFileSync(path.join(pageFolder, "page.tsx"), page);
process.on("SIGINT", () => { cleanUp(); process.exit(1); });
process.on("SIGTERM", () => { cleanUp(); process.exit(1); });
server.listen(3199, "127.0.0.1", () => console.log("Open http://localhost:3000/eden-stills and wait for \"Done\"."));
