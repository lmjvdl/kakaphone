import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

interface HeroControlsProps {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

const arrow = "transition-smooth hidden size-11 items-center justify-center border border-fg/30 bg-surface-raised text-fg hover:border-fg hover:bg-fg hover:text-surface sm:flex";

/** Slide counter with thin segment bars and two square arrows, tucked into the plate's lower edge. */
export function HeroControls({ labels, selected, onSelect, onPrev, onNext }: HeroControlsProps) {
  return (
    <div className="absolute inset-x-6 bottom-5 flex items-center justify-between sm:inset-x-12">
      <div className="flex items-center gap-3">
        <span className="text-xs font-black tabular-nums">
          {formatNumber(selected + 1).padStart(2, "۰")} / {formatNumber(labels.length).padStart(2, "۰")}
        </span>
        <div className="flex items-center gap-1">
          {labels.map((label, index) => (
            <button key={label} type="button" aria-label={label} aria-current={selected === index} onClick={() => onSelect(index)} className="group flex h-6 items-center">
              <span className={cn("transition-smooth block h-0.5 w-8", selected === index ? "bg-fg" : "bg-fg/25 group-hover:bg-fg/60")} />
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
