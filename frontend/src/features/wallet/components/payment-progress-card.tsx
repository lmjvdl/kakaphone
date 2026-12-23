"use client";

import { Clock, Wallet } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { checkoutResultSchema } from "@/features/checkout/schemas";
import type { Order } from "@/features/orders/schemas";
import { PaymentSteps } from "@/features/wallet/components/payment-steps";
import { notify, requestJson } from "@/lib/api/client";
import { formatDateTime, formatNumber, formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

/** An order paid in part: how far it is, why another payment is needed, until when, and the button for the next step. */
export function PaymentProgressCard({ order }: { order: Pick<Order, "number" | "total" | "payment_progress"> }) {
  const [busy, setBusy] = useState(false);
  const progress = order.payment_progress;
  if (!progress) return null;
  const [next] = progress.steps;
  const percent = Math.floor((progress.paid / order.total) * 100);
  const pay = async () => {
    setBusy(true);
    const result = await requestJson({ method: "POST", path: `/shop/orders/${order.number}/pay/`, schema: checkoutResultSchema });
    notify(result);
    if (result.ok) window.location.assign(result.data.payment_url);
    else setBusy(false);
  };
  return (
    <section className="flex flex-col gap-4 rounded-card border border-accent/60 bg-surface-raised p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-signal-ink"><Wallet aria-hidden className="size-5" /></span>
        <div className="flex flex-col gap-1">
          <h2 className="font-extrabold">{strings.progressTitle(formatToman(progress.remaining))}</h2>
          <p className="text-sm leading-7 text-fg-muted">
            {strings.progressSafe(formatToman(progress.paid))}
            {progress.max_amount !== null && ` ${strings.splitWhy(formatToman(progress.max_amount))}`}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <div role="progressbar" aria-label={strings.progressLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2.5 overflow-hidden rounded-full bg-surface-sunken">
          <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
        </div>
        <p className="flex justify-between text-xs text-fg-muted"><span>{formatNumber(percent)}٪ پرداخت شده</span><span>از {formatToman(order.total)}</span></p>
      </div>
      <PaymentSteps paid={progress.paid} steps={progress.steps} />
      <Button onClick={() => void pay()} disabled={busy} className="h-12 w-full">
        {busy ? strings.redirectingToGateway : next === undefined ? strings.finishOrder : strings.payStep(formatToman(next))}
      </Button>
      <p className="flex items-start gap-2 text-xs leading-6 text-fg-muted">
        <Clock aria-hidden className="mt-1 size-4 shrink-0" />
        {strings.progressDeadline(formatDateTime(progress.reserved_until))}
      </p>
    </section>
  );
}
