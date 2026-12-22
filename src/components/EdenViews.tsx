import type { Viewpoint } from "@/lib/eden3d/scene";

const VIEWS: { from: Viewpoint; label: string }[] = [
  { from: "front", label: "Front" },
  { from: "ponds", label: "Ponds" },
  { from: "terrace", label: "Terrace" },
];

interface EdenViewsProps {
  /** The view on show, or null once the visitor has turned away from it. */
  from: Viewpoint | null;
  onChoose: (from: Viewpoint) => void;
}

/** Buttons for the three viewpoints. */
export function EdenViews({ from, onChoose }: EdenViewsProps) {
  return (
    <div role="group" aria-label="Look at Eden from" className="absolute right-4 top-4 z-10 flex rounded-full bg-black/55 p-1 md:right-8 md:top-8">
      {VIEWS.map((view) => (
        <button
          key={view.from}
          type="button"
          aria-pressed={from === view.from}
          onClick={() => onChoose(view.from)}
          className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            from === view.from ? "bg-white text-stone-900" : "text-white hover:bg-white/15"
          }`}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}
