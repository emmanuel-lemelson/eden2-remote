"use client";

import { useEffect, useRef, useState } from "react";
import { EdenModel } from "@/components/EdenModel";
import { EdenStills } from "@/components/EdenStills";
import { isModestDevice } from "@/lib/eden-device";

/** The estate in 3D at a snowy sunset, across the full width of the page. */
export function EdenShowcase() {
  const frameRef = useRef<HTMLDivElement>(null);
  /** Nothing until someone scrolls close; then the live model, or finished pictures of it on phones that would struggle. */
  const [show, setShow] = useState<"nothing" | "model" | "pictures">("nothing");

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    // Built only when someone scrolls close, so it never slows the first page load.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setShow(isModestDevice() ? "pictures" : "model");
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <section data-analytics-context="eden_3d" aria-labelledby="eden-3d-title">
      <div
        ref={frameRef}
        className="relative h-[36rem] overflow-hidden bg-[linear-gradient(#33435f,#8a6f7c_38%,#d9925f_52%,#5a5f78_56%,#8b93ad)] md:h-[min(46rem,82svh)] md:min-h-[34rem]"
      >
        {show === "model" ? <EdenModel onUnavailable={() => setShow("pictures")} /> : null}
        {show === "pictures" ? <EdenStills /> : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent pb-6 pt-24 text-white md:pb-9">
          <div className="lux-container">
            <h2 id="eden-3d-title" className="text-3xl font-normal leading-tight tracking-[-0.01em] md:text-5xl">
              Snowfall at Sunset
            </h2>
            <p className="mt-2 max-w-md text-base text-white/90">
              Eden in 3D, below Mount Mansfield. {show === "pictures" ? "Choose a view." : "Drag to look around."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
