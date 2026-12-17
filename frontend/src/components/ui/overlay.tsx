"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
}

/** Full-screen layer (menu, search). Closes on Escape, locks page scroll and only animates opacity/transform. */
export function Overlay({ open, onClose, label, children, className }: OverlayProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface text-fg transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
        open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
        className,
      )}
    >
      <div className="page-container flex h-16 shrink-0 items-center justify-end lg:h-20">
        <button
          type="button"
          aria-label={strings.closeMenu}
          onClick={onClose}
          className="transition-smooth flex size-11 items-center justify-center rounded-full border border-border hover:bg-surface-sunken active:scale-90"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="page-container flex-1 pb-16">{children}</div>
    </div>
  );
}
