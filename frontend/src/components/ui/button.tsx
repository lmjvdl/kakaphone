import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Variant = "primary" | "soft" | "ghost" | "accent" | "outline" | "danger" | "danger-ghost";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-accent hover:text-accent-fg",
  accent: "bg-accent text-accent-fg hover:brightness-95",
  soft: "bg-surface-sunken text-fg hover:bg-border",
  outline: "border border-fg text-fg hover:bg-fg hover:text-surface",
  ghost: "text-fg hover:bg-surface-sunken",
  danger: "bg-danger text-danger-fg hover:opacity-90",
  "danger-ghost": "text-danger hover:bg-danger/10",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

/** Square-cut action button: ink fills with a signal-colour hover, hairline outline for secondary actions. */
export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "transition-smooth inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold",
        "active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
