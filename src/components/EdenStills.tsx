"use client";

import { useEffect, useRef, useState } from "react";
import { EdenViews } from "@/components/EdenViews";
import { EDEN_STILLS, EDEN_STILLS_VERSION } from "@/data/eden-stills";
import type { Viewpoint } from "@/lib/eden3d/scene";

const DESCRIPTIONS: Record<Viewpoint, string> = {
  front: "3D model of Eden: The Lemelson Estate from the front at sunset in falling snow, with Mount Mansfield behind",
  ponds: "3D model of Eden at sunset from above its two ponds, with Mount Mansfield behind",
  terrace: "3D model of Eden's snow-covered terrace, spa and pool at sunset",
};

/** A soft round spot, drawn once and then stamped for every flake and lamp. */
function makeSpot(colour: string) {
  const spot = document.createElement("canvas");
  spot.width = spot.height = 32;
  const pen = spot.getContext("2d")!;
  const fade = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  fade.addColorStop(0, `rgba(${colour},1)`);
  fade.addColorStop(0.4, `rgba(${colour},0.55)`);
  fade.addColorStop(1, `rgba(${colour},0)`);
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 32, 32);
  return spot;
}

/** Snow and flickering lamps over a finished picture. Costs almost nothing, even on very old phones. */
function animate(canvas: HTMLCanvasElement, from: () => Viewpoint) {
  const pen = canvas.getContext("2d");
  if (!pen) return () => {};
  const flake = makeSpot("240,243,252");
  const lamp = makeSpot("255,160,70");
  const flakes = Array.from({ length: 130 }, () => {
    // Most are far away and small; a few drift past close by.
    const near = Math.random() ** 3;
    return { x: Math.random(), y: Math.random(), near, sway: Math.random() * 6.3 };
  });
  let request = 0;
  let last = 0;
  let clock = 0;

  const draw = (time: number) => {
    request = requestAnimationFrame(draw);
    if (time - last < 30) return;
    const step = Math.min(time - last, 60) / 1000;
    last = time;
    clock += step;
    const { clientWidth, clientHeight } = canvas;
    const width = Math.round(clientWidth * 1.5);
    const height = Math.round(clientHeight * 1.5);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    pen.clearRect(0, 0, width, height);

    // Lamps follow the picture, which is cropped to fill the frame.
    const shape = clientWidth >= 768 ? "wide" : "tall";
    const [w, h] = shape === "wide" ? [16, 9] : [3, 4];
    const scale = Math.max(width / w, height / h);
    EDEN_STILLS[from()][shape].forEach(([x, y, size], i) => {
      const r = size * h * scale;
      pen.globalAlpha = 0.34 + 0.07 * Math.sin(clock * 2.3 + i * 2) * Math.sin(clock * 3.7 + i);
      pen.drawImage(lamp, width / 2 + (x - 0.5) * w * scale - r, height / 2 + (y - 0.5) * h * scale - r, r * 2, r * 2);
    });
    for (const f of flakes) {
      f.y += step * (0.035 + 0.075 * f.near);
      if (f.y > 1.03) {
        f.y = -0.03;
        f.x = Math.random();
      }
      const r = (1.5 + 6.5 * f.near) * 1.5;
      const x = (f.x + Math.sin(clock * 0.5 + f.sway) * 0.012) * width;
      pen.globalAlpha = 0.85 - 0.5 * f.near;
      pen.drawImage(flake, x - r, f.y * height - r, r * 2, r * 2);
    }
  };

  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request);
    if (entry.isIntersecting) request = requestAnimationFrame(draw);
  });
  seen.observe(canvas);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(request);
  };
}

/** Finished pictures of the 3D model with live snow, for phones that cannot draw the model themselves. */
export function EdenStills() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [from, setFrom] = useState<Viewpoint>("front");
  const [loaded, setLoaded] = useState<Viewpoint[]>([]);
  const [asked, setAsked] = useState<Viewpoint[]>(["front"]);
  // Keep showing the last picture until the next one has arrived.
  const [shown, setShown] = useState<Viewpoint>("front");
  const shownRef = useRef(shown);

  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  useEffect(() => {
    if (loaded.includes(from)) setShown(from);
  }, [from, loaded]);

  const started = loaded.length > 0;
  useEffect(() => {
    if (!started || !canvasRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return animate(canvasRef.current, () => shownRef.current);
  }, [started]);

  return (
    <>
      {asked.map((view) => {
        const source = (shape: string, type: string) => `/images/eden-3d/${view}-${shape}.${type}?v=${EDEN_STILLS_VERSION}`;
        const visible = shown === view && loaded.includes(view);
        return (
          <picture key={view}>
            <source media="(min-width: 768px)" type="image/avif" srcSet={source("wide", "avif")} />
            <source media="(min-width: 768px)" type="image/webp" srcSet={source("wide", "webp")} />
            <source type="image/avif" srcSet={source("tall", "avif")} />
            <img
              src={source("tall", "webp")}
              alt={visible ? DESCRIPTIONS[view] : ""}
              decoding="async"
              onLoad={() => setLoaded((views) => (views.includes(view) ? views : [...views, view]))}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${visible ? "opacity-100" : "opacity-0"}`}
            />
          </picture>
        );
      })}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <EdenViews
        from={from}
        onChoose={(next) => {
          setFrom(next);
          setAsked((views) => (views.includes(next) ? views : [...views, next]));
        }}
      />
    </>
  );
}
