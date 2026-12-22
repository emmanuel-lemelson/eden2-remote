"use client";

import { useEffect, useRef, useState } from "react";
import { EdenViews } from "@/components/EdenViews";
import type { EdenScene, Viewpoint } from "@/lib/eden3d/scene";

interface EdenModelProps {
  /** Called if this device cannot show the model, or is too slow to. */
  onUnavailable: () => void;
}

/** How long a visible model may take to appear before finished pictures are shown instead. */
const PATIENCE = 8000;

/** The estate in 3D. Its code loads only when mounted; it fades in once the picture is finished. */
export function EdenModel({ onUnavailable }: EdenModelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<EdenScene | null>(null);
  const unavailableRef = useRef(onUnavailable);
  const [visible, setVisible] = useState(false);
  const [from, setFrom] = useState<Viewpoint | null>("front");

  useEffect(() => {
    unavailableRef.current = onUnavailable;
  }, [onUnavailable]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let onScreen = false;
    let ready = false;
    let cleanUp = () => {};
    const unavailable = () => {
      if (!cancelled) unavailableRef.current();
    };
    const giveUp = () => {
      if (!ready && !document.hidden) unavailable();
    };
    // Building it gets longer, as that starts before anyone can see it.
    let timer = window.setTimeout(giveUp, PATIENCE * 2);

    import("@/lib/eden3d/scene")
      .then(async ({ createEdenScene }) => {
        if (cancelled) return;
        const scene = await createEdenScene(canvas, {
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => {
            ready = true;
            setVisible(true);
          },
          onLost: unavailable,
        });
        if (cancelled) {
          scene?.dispose();
          return;
        }
        if (!scene) {
          unavailable();
          return;
        }
        sceneRef.current = scene;

        // Draw only while the model can be seen, or is about to be, to spare batteries.
        const update = () => {
          const watched = onScreen && !document.hidden;
          scene.setRunning(watched);
          window.clearTimeout(timer);
          if (watched && !ready) timer = window.setTimeout(giveUp, PATIENCE);
        };
        const seen = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          update();
        }, { rootMargin: "300px 0px" });
        const sized = new ResizeObserver(() => scene.resize());
        seen.observe(canvas);
        sized.observe(canvas);
        document.addEventListener("visibilitychange", update);
        cleanUp = () => {
          seen.disconnect();
          sized.disconnect();
          document.removeEventListener("visibilitychange", update);
          sceneRef.current = null;
          scene.dispose();
        };
      })
      .catch(unavailable);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanUp();
    };
  }, []);

  const drag = useRef<{ x: number; y: number } | null>(null);

  const turn = (across: number, up: number) => {
    sceneRef.current?.turn(across, up);
    setFrom(null);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="3D model of Eden: The Lemelson Estate at sunset in falling snow. Use the arrow keys to look around it."
        tabIndex={visible ? 0 : -1}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          drag.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const { x, y } = drag.current;
          // Touch only turns sideways, so swiping up or down still scrolls the page.
          const up = event.pointerType === "touch" ? 0 : (event.clientY - y) * 0.003;
          turn((x - event.clientX) * 0.005, up);
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(event) => {
          const step = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key];
          if (!step) return;
          event.preventDefault();
          turn(step[0], step[1]);
        }}
        className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y outline-none transition-opacity duration-[1400ms] active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c2a060] ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />
      {visible ? (
        <EdenViews
          from={from}
          onChoose={(next) => {
            sceneRef.current?.look(next);
            setFrom(next);
          }}
        />
      ) : null}
    </>
  );
}
