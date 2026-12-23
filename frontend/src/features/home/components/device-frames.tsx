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

/**
 * A tablet lying in landscape: metal rim, even bezel, front camera and side keys. The children are its screen.
 * On a phone the visitor already holds a device, so there the frame disappears and only its content is left.
 */
export function TabletFrame({ children, className }: DeviceProps) {
  return (
    <div className={cn("relative", className)}>
      <span aria-hidden className={cn(KEY, "-top-[3px] start-[9%] h-[3px] w-12 max-sm:hidden")} />
      <span aria-hidden className={cn(KEY, "-top-[3px] start-[17%] h-[3px] w-12 max-sm:hidden")} />
      <div className="relative h-full sm:rounded-[2.1rem] sm:bg-device-edge sm:p-[3px] sm:shadow-device">
        <div className="relative h-full overflow-hidden rounded-3xl sm:rounded-[1.95rem] sm:bg-device-bezel sm:p-3.5 sm:ring-1 sm:ring-device-shine">
          <span aria-hidden className="absolute top-1/2 start-1.5 size-1.5 -translate-y-1/2 rounded-full bg-device-lens max-sm:hidden" />
          <div className="relative h-full overflow-hidden rounded-3xl bg-surface sm:rounded-[1.25rem]">{children}</div>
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
