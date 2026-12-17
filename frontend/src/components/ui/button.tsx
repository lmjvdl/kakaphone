import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Variant = "primary" | "soft" | "ghost" | "accent" | "outline";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-fg hover:brightness-105",
  accent: "bg-accent text-accent-fg hover:opacity-85",
  soft: "bg-surface-sunken text-fg hover:bg-border",
  outline: "border border-fg/30 text-fg hover:border-fg hover:bg-fg hover:text-surface",
  ghost: "text-fg hover:bg-surface-sunken",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

/** Pill-shaped action button: surfaces are angular, actions are round (the Kakaphone contrast). */
export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "transition-smooth inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-black",
        "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
