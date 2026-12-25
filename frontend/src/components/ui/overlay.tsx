"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  /** Written beside the close icon, for layers people back out of rather than close (search). */
  closeText?: string;
}

const never = () => () => undefined;

/**
 * Full-screen layer (menu, search), drawn straight in the body: inside the header its blurred glass would become the
 * containing block and squeeze the layer into the bar. Closes on Escape, on any link (the tab bar stays above it) and on page change; locks page scroll and only animates opacity/transform.
 */
export function Overlay({ open, onClose, label, children, closeText }: OverlayProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(never, () => true, () => false);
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

  if (!mounted) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-35 flex flex-col overflow-y-auto overscroll-contain bg-surface/95 text-fg backdrop-blur-2xl transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
        open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
      )}
    >
      <div className="page-container flex h-16 shrink-0 items-center justify-end">
        <button
          type="button"
          aria-label={closeText ?? strings.closeMenu}
          onClick={onClose}
          className={cn("transition-smooth glass flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold hover:bg-surface-sunken active:scale-95", closeText ? "px-4" : "w-11")}
        >
          {closeText}
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="page-container flex-1 pb-32 lg:pb-10">{children}</div>
    </div>,
    document.body,
  );
}
