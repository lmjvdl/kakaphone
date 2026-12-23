import Link from "next/link";

import type { Order } from "@/features/orders/schemas";
import { PaymentProgressCard } from "@/features/wallet/components/payment-progress-card";
import { strings } from "@/lib/strings";

/** Shown instead of a new checkout while another order is only paid in part. */
export function OpenOrderNotice({ order }: { order: Order }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-extrabold">{strings.openOrderTitle}</h2>
        <p className="text-sm leading-7 text-fg-muted">{strings.openOrderHint}</p>
      </div>
      <PaymentProgressCard order={order} />
      <Link href={`/orders/${order.number}`} className="transition-smooth inline-flex h-12 items-center justify-center rounded-xl bg-surface-sunken px-5 text-sm font-bold hover:bg-border">{strings.orderDetails}</Link>
    </div>
  );
}
