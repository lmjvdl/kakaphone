"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 1000;
const time = new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Tehran" });
const date = new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Tehran" });

const subscribe = (notify: () => void) => {
  const timer = setInterval(notify, TICK_MS);
  return () => clearInterval(timer);
};
const currentMinute = () => Math.floor(Date.now() / 60_000);

/** The shop's clock and Jalali date, as on a phone's lock screen; keeps its space until the browser knows the time. */
export function LockClock() {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute * 60_000);
  return (
    <div className="text-center" aria-hidden={now === null}>
      <p className="min-h-6 text-sm font-medium text-fg-muted">{now && date.format(now)}</p>
      <p className="min-h-[1em] text-7xl leading-none font-black tracking-tight tabular-nums" dir="ltr">{now && time.format(now)}</p>
    </div>
  );
}
