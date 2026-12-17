"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { strings } from "@/lib/strings";

interface Step {
  href: string;
  title: string;
}

const KEY = "visited-trail";
const MAX_STEPS = 5;

function readSteps(): Step[] {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((step): step is Step => typeof step?.href === "string" && typeof step?.title === "string") : [];
  } catch {
    return [];
  }
}

/** The pages the visitor walked through in this tab (newest last); revisiting a page cuts the trail back to it. */
export function nextTrail(steps: Step[], current: Step): Step[] {
  const seen = steps.findIndex((step) => step.href === current.href);
  const base = seen >= 0 ? steps.slice(0, seen) : steps;
  return [...base, current].slice(-MAX_STEPS);
}

/** Compact "your path" strip under the header: earlier pages are links back, the current page is plain text. */
export function VisitedTrail() {
  const pathname = usePathname();
  const [steps, setSteps] = useState<Step[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const title = pathname === "/" ? strings.home : document.title.split(" | ")[0] || pathname;
      const trail = nextTrail(readSteps(), { href: pathname, title });
      sessionStorage.setItem(KEY, JSON.stringify(trail));
      setSteps(trail);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (steps.length < 2) return null;
  return (
    <nav aria-label={strings.visitedTrail} className="-mx-1 mb-1 overflow-x-auto px-1">
      <ol className="flex w-max min-w-full items-center gap-1 text-xs text-fg-muted">
        <li className="me-1 font-bold text-fg">{strings.visitedTrail}</li>
        {steps.map((step, index) => {
          const last = index === steps.length - 1;
          return (
            <li key={step.href} className="flex items-center gap-1">
              {index > 0 && <ChevronLeft aria-hidden className="size-3 shrink-0" />}
              {last ? (
                <span aria-current="page" className="max-w-[12rem] truncate rounded-full bg-surface-sunken px-2.5 py-1 font-bold text-fg">{step.title}</span>
              ) : (
                <Link href={step.href} className="transition-smooth max-w-[10rem] truncate rounded-full border border-border px-2.5 py-1 hover:border-accent hover:text-fg">{step.title}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
