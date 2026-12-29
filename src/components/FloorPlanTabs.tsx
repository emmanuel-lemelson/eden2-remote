"use client";

import { useState } from "react";
import { captureEvent } from "@/lib/analytics";

interface FloorSpec {
  id: string;
  label: string;
  title: string;
  image: string;
  alt: string;
  highlights: { name: string; detail: string }[];
}

const FLOORS: FloorSpec[] = [
  {
    id: "first",
    label: "First floor",
    title: "Main level — First floor",
    image: "/images/eden-floorplan-first-floor.png",
    alt: "Illustrative architectural floor plan of the first floor at Eden: The Lemelson Estate",
    highlights: [
      {
        name: "Grand Foyer & Great Room",
        detail: "Curved staircase, wood-burning stone fireplace, baby grand piano, and Sonos speakers.",
      },
      {
        name: "Kitchen & Dining",
        detail: "Gourmet kitchen, sunlit breakfast nook, formal dining room, and three-seasons sunroom.",
      },
      {
        name: "Main-Level Suites",
        detail: "Second Primary Suite with en-suite bath plus three family bedrooms with single-level access.",
      },
    ],
  },
  {
    id: "second",
    label: "Second floor",
    title: "Upper level — Second floor & Guest Apartment",
    image: "/images/eden-floorplan-second-floor.png",
    alt: "Illustrative architectural floor plan of the second floor and guest apartment at Eden: The Lemelson Estate",
    highlights: [
      {
        name: "Primary Suite Sanctuary",
        detail: "Private garden balcony, sitting lounge, adjoining nursery, and estate views.",
      },
      {
        name: "Dressing & Spa Bath",
        detail: "Custom honey-wood walk-in closet with marble island and in-suite safe, second closet, and soaking tub.",
      },
      {
        name: "Self-Contained Guest Apartment",
        detail: "Private wing above the garage with full kitchen, living room, primary bedroom, and twin bedroom.",
      },
    ],
  },
  {
    id: "lower",
    label: "Lower level",
    title: "Lower level — Wellness, cinema & recreation",
    image: "/images/eden-floorplan-lower-level.png",
    alt: "Illustrative architectural floor plan of the lower level wellness and recreation wing at Eden: The Lemelson Estate",
    highlights: [
      {
        name: "Indoor Spa Wing",
        detail: "Indoor stone whirlpool tub, dry cedar sauna, mosaic steam shower, and double vanity.",
      },
      {
        name: "Private Cinema Lounge",
        detail: "86-inch 4K TV, Denon surround sound, and leather sofas by the fireplace.",
      },
      {
        name: "Game Hall & Fitness Studio",
        detail: "Full-size billiards, foosball, air hockey, sunlit exercise studio, and direct garden walk-out.",
      },
    ],
  },
];

export function FloorPlanTabs() {
  const [activeId, setActiveId] = useState<string>("first");
  const active = FLOORS.find((f) => f.id === activeId) ?? FLOORS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h2 className="text-3xl font-normal leading-[1.12] text-[#1f1b17] md:text-4xl">
            Architectural floor plans
          </h2>
          <p className="max-w-[54ch] text-[15px] leading-[1.6] text-[#44403c] md:text-base">
            Explore all three levels across 11,400+ square feet to plan suites for multi-generational families and groups of up to 20.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2" role="tablist" aria-label="Estate floor levels">
          {FLOORS.map((floor) => {
            const isSelected = floor.id === active.id;
            return (
              <button
                key={floor.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  if (floor.id !== active.id) {
                    captureEvent("floor_plan_tab_selected", {
                      floor_id: floor.id,
                      floor_label: floor.label,
                      page_path: window.location.pathname,
                    });
                  }
                  setActiveId(floor.id);
                }}
                className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition duration-200 ${
                  isSelected
                    ? "bg-[#111111] text-white"
                    : "bg-[#f8f3ea] text-[#1f1b17] hover:bg-[#efe6d6]"
                }`}
              >
                {floor.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="flex items-center justify-center rounded-2xl border border-[#e7dfd1] bg-white p-4 sm:p-6 lg:col-span-7">
          <picture className="w-full">
            <source
              type="image/avif"
              srcSet={`${active.image.replace(/\.png$/i, "")}@800w.avif 800w, ${active.image.replace(/\.png$/i, "")}@1200w.avif 1200w`}
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
            <source
              type="image/webp"
              srcSet={`${active.image.replace(/\.png$/i, "")}@800w.webp 800w, ${active.image.replace(/\.png$/i, "")}@1200w.webp 1200w`}
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
            <img
              src={active.image}
              alt={active.alt}
              loading="lazy"
              className="h-auto max-h-[420px] w-full object-contain"
            />
          </picture>
        </div>

        <div className="flex flex-col justify-center space-y-4 rounded-2xl bg-[#f8f3ea] p-6 sm:p-8 lg:col-span-5">
          <h3 className="text-2xl font-normal text-[#1f1b17]">{active.title}</h3>
          <ul className="space-y-3 text-[15px] leading-[1.6] text-[#44403c]">
            {active.highlights.map((item) => (
              <li key={item.name}>
                <strong className="font-semibold text-[#1f1b17]">{item.name}:</strong> {item.detail}
              </li>
            ))}
          </ul>
          <p className="pt-1 text-xs text-stone-500">
            Illustrative architectural layout.
          </p>
        </div>
      </div>
    </div>
  );
}
