import { Layers } from "lucide-react";

import { PaymentSteps } from "@/features/wallet/components/payment-steps";
import { formatNumber, formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

/** Before paying: why this amount needs several payments, what each one is, and what happens to the money in between. */
export function SplitPaymentNotice({ steps, limit }: { steps: number[]; limit: number }) {
  if (steps.length < 2) return null;
  return (
    <section aria-label={strings.splitTitle(formatNumber(steps.length))} className="animate-fade-up flex flex-col gap-4 rounded-card border border-accent/60 bg-surface-raised p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-signal-ink"><Layers aria-hidden className="size-5" /></span>
        <div className="flex flex-col gap-1">
          <h3 className="font-extrabold">{strings.splitTitle(formatNumber(steps.length))}</h3>
          <p className="text-sm leading-7 text-fg-muted">{strings.splitWhy(formatToman(limit))}</p>
        </div>
      </div>
      <PaymentSteps paid={0} steps={steps} />
      <p className="rounded-xl bg-surface-sunken p-3 text-sm leading-7">{strings.splitHow}</p>
    </section>
  );
}
