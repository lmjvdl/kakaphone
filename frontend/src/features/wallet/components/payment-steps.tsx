import { Check } from "lucide-react";

import { cn } from "@/lib/cn";
import { formatNumber, formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

interface PaymentStepsProps {
  /** Toman already in the wallet for this order; 0 before the first payment. */
  paid: number;
  /** Payments still needed, in order. */
  steps: number[];
}

/** The payments of a large order as a numbered list: what is done, what comes now and what is left. */
export function PaymentSteps({ paid, steps }: PaymentStepsProps) {
  const row = "flex items-center gap-3 text-sm";
  const dot = "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold";
  return (
    <ol className="flex flex-col gap-2.5">
      {paid > 0 && (
        <li className={row}>
          <span className={cn(dot, "bg-success/20")}><Check aria-hidden className="size-4" /></span>
          <span className="flex-1 text-fg-muted">{strings.stepsPaid}</span>
          <b>{formatToman(paid)}</b>
        </li>
      )}
      {steps.map((amount, index) => (
        <li key={index} aria-current={index === 0 ? "step" : undefined} className={row}>
          <span className={cn(dot, index === 0 ? "bg-accent text-accent-fg" : "bg-surface-sunken text-fg-muted")}>{formatNumber(index + 1)}</span>
          <span className={cn("flex-1", index > 0 && "text-fg-muted")}>{index === 0 ? strings.stepNow : strings.stepLater}</span>
          <b className={cn(index > 0 && "font-medium text-fg-muted")}>{formatToman(amount)}</b>
        </li>
      ))}
    </ol>
  );
}
