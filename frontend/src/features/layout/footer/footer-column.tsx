"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/cn";
import type { FooterColumnData } from "@/features/layout/footer/footer-data";

/** Link column: an accordion on mobile, always open from the md breakpoint up. The links stay in the HTML either way. */
export function FooterColumn({ column }: { column: FooterColumnData }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="min-w-0 border-b border-border md:border-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between text-[0.8rem] font-bold md:pointer-events-none md:min-h-0 md:pb-2"
        >
          {column.title}
          <ChevronDown aria-hidden className={cn("transition-smooth size-4 text-fg-muted md:hidden", open && "rotate-180")} />
        </button>
      </h3>
      <div id={panelId} className={cn("transition-smooth grid md:grid-rows-[1fr] md:opacity-100", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <ul className="min-h-0 overflow-hidden text-xs max-md:pb-2">
          {column.links.map((link) => (
            <li key={link.href}>
              {link.image === undefined ? (
                <Link href={link.href} className="transition-smooth block truncate py-2.5 text-fg-muted hover:text-fg md:py-1">{link.label}</Link>
              ) : (
                <Link href={link.href} className="transition-smooth flex items-center gap-2.5 py-1 text-fg-muted hover:text-fg">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-on-scrim"><MediaImage src={link.image} alt="" sizes="40px" fit="contain" /></span>
                  <span className="line-clamp-2 min-w-0 leading-5">{link.label}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
