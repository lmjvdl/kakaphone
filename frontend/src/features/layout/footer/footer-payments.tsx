import Link from "next/link";

import { GatewayLogo } from "@/features/checkout/components/gateway-logo";
import type { PaymentGateway } from "@/features/checkout/schemas";
import { EnamadSeal } from "@/features/layout/footer/enamad-seal";
import { parseEnamadUrl } from "@/features/layout/footer/footer-data";
import { cn } from "@/lib/cn";

/** "دیجی‌پی (اعتباری و اقساطی)" → "دیجی‌پی"; the full title stays as the tooltip. */
const shortTitle = (title: string): string => title.replace(/\s*\(.*\)\s*$/, "") || title;

/** The plain bank card gateway works at checkout but is not a payment brand worth advertising. */
const UNADVERTISED_KINDS: readonly string[] = ["sadad"];

interface FooterPaymentsProps {
  enamad: string | undefined;
  /** Gateways customers can pay with right now; a new one in the admin panel shows up here by itself. */
  gateways: PaymentGateway[];
}

/** Payment marks as equal named plates that wrap into as many rows as needed, with the trust seal at the end of the row. */
export function FooterPayments({ enamad, gateways: active }: FooterPaymentsProps) {
  const gateways = active.filter(({ kind }) => !UNADVERTISED_KINDS.includes(kind));
  const badge = parseEnamadUrl(enamad);
  /** Phones show three tiles a row, or four when three would leave a single one alone in the last row. */
  const leavesOrphan = gateways.length > 1 && gateways.length % 3 === 1;
  if (!enamad && gateways.length === 0) return null;
  return (
    <section aria-label="روش‌های پرداخت و نماد اعتماد" className="flex flex-col gap-4 border-border sm:flex-row sm:items-center sm:justify-between sm:gap-5 md:border-t md:pt-5">
      {gateways.length > 0 && (
        <div className="flex min-w-0 flex-col gap-3">
          <Link href="/payment-methods" className="transition-smooth shrink-0 text-[0.8rem] font-bold hover:text-signal-ink">روش‌های پرداخت</Link>
          <ul className={cn("grid gap-x-2.5 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-3", leavesOrphan ? "grid-cols-4" : "grid-cols-3")}>
            {gateways.map((gateway) => (
              <li key={gateway.id} title={gateway.title} className="transition-smooth flex min-w-0 flex-col gap-1.5 hover:-translate-y-0.5 sm:w-24">
                <GatewayLogo gateway={gateway} tile="plate" />
                <span className="truncate text-center text-[0.7rem] font-medium text-fg-muted">{shortTitle(gateway.title)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {badge ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border p-2.5 ps-4 sm:border-0 sm:p-0">
          <span className="text-xs font-medium text-fg-muted sm:hidden">نماد اعتماد الکترونیکی فروشگاه</span>
          <EnamadSeal badge={badge} />
        </div>
      ) : enamad && (
        <a href={enamad} target="_blank" rel="noopener noreferrer" className="transition-smooth shrink-0 rounded-lg border border-border px-3 py-2 text-xs hover:border-fg">نماد اعتماد الکترونیکی</a>
      )}
    </section>
  );
}
