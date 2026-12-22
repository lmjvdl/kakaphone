"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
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

/** Full-screen layer (menu, search). Closes on Escape, on any link (the tab bar stays above it) and on page change; locks page scroll and only animates opacity/transform. */
export function Overlay({ open, onClose, label, children, className }: OverlayProps) {
  const pathname = usePathname();
  useEffect(() => onClose(), [pathname, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    const onClick = (event: MouseEvent) => event.target instanceof Element && event.target.closest("a") && onClose();
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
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
        "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface/92 text-fg backdrop-blur-2xl transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
        open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
        className,
      )}
    >
      <div className="page-container flex h-16 shrink-0 items-center justify-end">
        <button
          type="button"
          aria-label={strings.closeMenu}
          onClick={onClose}
          className="transition-smooth glass flex size-10 items-center justify-center rounded-full hover:bg-surface-sunken active:scale-90"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="page-container flex-1 pb-10">{children}</div>
    </div>
  );
}
