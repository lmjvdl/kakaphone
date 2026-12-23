"use client";

import { useSyncExternalStore } from "react";

const MINUTE_MS = 60_000;
const CHECK_MS = 5_000;

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, CHECK_MS);
  return () => clearInterval(timer);
}
const currentMinute = (): number => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;

/** The current time, changing once a minute; null while rendering on the server, whose clock may be cached. */
export const useMinuteClock = (): number | null => useSyncExternalStore<number | null>(subscribe, currentMinute, () => null);
