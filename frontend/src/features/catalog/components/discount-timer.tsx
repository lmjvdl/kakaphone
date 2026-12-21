"use client";

import { Timer } from "lucide-react";

import { cn } from "@/lib/cn";
import { formatNumber, toPersianDigits } from "@/lib/format";
import { useTimeLeft } from "@/lib/hooks/use-time-left";
import { strings } from "@/lib/strings";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const pad = (value: number): string => String(value).padStart(2, "0");

/** "HH:MM:SS" with Persian digits, prefixed by whole days when there are any. */
export function formatTimeLeft(ms: number): string {
  const days = Math.floor(ms / DAY);
  const clock = toPersianDigits(
    `${pad(Math.floor((ms % DAY) / HOUR))}:${pad(Math.floor((ms % HOUR) / MINUTE))}:${pad(Math.floor((ms % MINUTE) / SECOND))}`,
  );
  return days > 0 ? `${formatNumber(days)} ${strings.dayUnit} و ${clock}` : clock;
}

interface DiscountTimerProps {
  endsAt: string;
  className?: string;
}

/** Small glass pill that overlays the card image (no layout impact) and counts down to the end of the discount. */
export function DiscountTimer({ endsAt, className }: DiscountTimerProps) {
  const left = useTimeLeft(endsAt);
  if (left === null || left <= 0) return null;
  const urgent = left < HOUR;
  const text = formatTimeLeft(left);
  return (
    <div
      role="timer"
      aria-label={`${strings.discountEndsIn} ${text}`}
      className={cn(
        "pointer-events-none flex items-center gap-1 px-1.5 py-1 text-[11px] leading-none font-bold whitespace-nowrap",
        urgent ? "text-danger" : "text-fg-muted",
        className,
      )}
    >
      <Timer aria-hidden className={cn("size-3.5 shrink-0", urgent && "animate-pulse")} />
      <span className="tabular-nums">{text}</span>
    </div>
  );
}
