import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface DeviceProps {
  children: ReactNode;
  className?: string;
}

const KEY = "absolute rounded-full bg-device-edge";
/** Metal rim around a dark bezel; the inner line is the light that catches the polished edge. */
const BODY = "relative bg-device-edge shadow-device";
const BEZEL = "relative h-full overflow-hidden bg-device-bezel ring-1 ring-device-shine";

/** A tablet lying in landscape: metal rim, even bezel, front camera and side keys. The children are its screen. */
export function TabletFrame({ children, className }: DeviceProps) {
  return (
    <div className={cn("relative", className)}>
      <span aria-hidden className={cn(KEY, "-top-[3px] start-[9%] h-[3px] w-12")} />
      <span aria-hidden className={cn(KEY, "-top-[3px] start-[17%] h-[3px] w-12")} />
      <div className={cn(BODY, "h-full rounded-[1.6rem] p-[3px] sm:rounded-[2.1rem]")}>
        <div className={cn(BEZEL, "rounded-[1.45rem] p-2 sm:rounded-[1.95rem] sm:p-3.5")}>
          <span aria-hidden className="absolute top-1/2 start-[3px] size-1 -translate-y-1/2 rounded-full bg-device-lens sm:start-1.5 sm:size-1.5" />
          <div className="relative h-full overflow-hidden rounded-[1rem] bg-surface sm:rounded-[1.25rem]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** An iPhone held upright: titanium rim, thin bezel, Dynamic Island, side keys and the home indicator. */
export function PhoneFrame({ children, className }: DeviceProps) {
  return (
    <div className={cn("relative aspect-[9/19.3]", className)}>
      <span aria-hidden className={cn(KEY, "-start-[3px] top-[24%] h-[13%] w-[3px]")} />
      <span aria-hidden className={cn(KEY, "-end-[3px] top-[17%] h-[4%] w-[3px]")} />
      <span aria-hidden className={cn(KEY, "-end-[3px] top-[24%] h-[8%] w-[3px]")} />
      <span aria-hidden className={cn(KEY, "-end-[3px] top-[34%] h-[8%] w-[3px]")} />
      <div className={cn(BODY, "h-full rounded-[2.9rem] p-[3px]")}>
        <div className={cn(BEZEL, "rounded-[2.75rem] p-[7px]")}>
          <div className="relative h-full overflow-hidden rounded-[2.35rem] bg-surface">
            {children}
            <span aria-hidden className="pointer-events-none absolute start-1/2 top-2.5 z-20 h-[1.45rem] w-[5.2rem] translate-x-1/2 rounded-full bg-device-bezel">
              <span className="absolute end-2 top-1/2 size-2 -translate-y-1/2 rounded-full bg-device-lens" />
            </span>
            <span aria-hidden className="pointer-events-none absolute start-1/2 bottom-1.5 z-20 h-1 w-24 translate-x-1/2 rounded-full bg-fg/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
