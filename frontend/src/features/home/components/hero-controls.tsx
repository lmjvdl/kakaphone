import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

interface HeroControlsProps {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  /** Light controls for a dark slide. */
  dark: boolean;
}

const arrow = "transition-smooth hidden size-9 glass items-center justify-center rounded-full text-fg hover:bg-fg hover:text-surface @3xl:flex";

/** Slide counter with thin segment bars and two round arrows, tucked into the screen's lower edge. */
export function HeroControls({ labels, selected, onSelect, onPrev, onNext, dark }: HeroControlsProps) {
  return (
    <div className={cn("pointer-events-none absolute inset-x-5 bottom-3 flex text-fg items-center justify-between sm:inset-x-7 @3xl:inset-x-11 @3xl:bottom-5 [&_button]:pointer-events-auto", dark && "dark")}>
      <div className="flex items-center gap-3">
        <span className="text-xs font-black tabular-nums">
          {formatNumber(selected + 1).padStart(2, "۰")} / {formatNumber(labels.length).padStart(2, "۰")}
        </span>
        <div className="flex items-center gap-1">
          {labels.map((label, index) => (
            <button key={label} type="button" aria-label={label} aria-current={selected === index} onClick={() => onSelect(index)} className="group flex h-6 items-center">
              <span className={cn("transition-smooth block h-1 w-6 rounded-full @3xl:w-8", selected === index ? "bg-fg" : "bg-fg/25 group-hover:bg-fg/60")} />
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-1.5">
        <button type="button" aria-label="اسلاید قبلی" onClick={onPrev} className={arrow}>
          <ChevronRight className="size-5" />
        </button>
        <button type="button" aria-label="اسلاید بعدی" onClick={onNext} className={arrow}>
          <ChevronLeft className="size-5" />
        </button>
      </div>
    </div>
  );
}
