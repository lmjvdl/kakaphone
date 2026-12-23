"use client";

import { BatteryFull, Signal, Wifi } from "lucide-react";

import { formatTime, formatWeekday } from "@/lib/format";
import { useMinuteClock } from "@/lib/hooks/use-minute-clock";
import { cn } from "@/lib/cn";

/** What a new device shows on every poster; used until the browser's clock is known. */
const POSTER_TIME = "۹:۴۱";

interface DeviceStatusBarProps {
  /** Tablets write the date beside the time and have no cellular signal. */
  tablet?: boolean;
  className?: string;
}

/** Live clock on one side, connection and battery on the other, like the top edge of a real device. */
export function DeviceStatusBar({ tablet = false, className }: DeviceStatusBarProps) {
  const now = useMinuteClock();
  const iso = now === null ? null : new Date(now).toISOString();
  return (
    <div aria-hidden dir="ltr" className={cn("flex items-center justify-between font-bold", className)}>
      <span className="flex items-center gap-2">
        <span>{iso ? formatTime(iso) : POSTER_TIME}</span>
        {tablet && iso && <span dir="rtl" className="font-medium">{formatWeekday(iso)}</span>}
      </span>
      <span className="flex items-center gap-1">
        {!tablet && <Signal className="size-3" />}
        <Wifi className="size-3" />
        <BatteryFull className="size-4" />
      </span>
    </div>
  );
}
