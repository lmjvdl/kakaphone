import type { InstallmentOffer } from "@/features/catalog/schemas";
import { GatewayLogo } from "@/features/checkout/components/gateway-logo";
import { formatNumber, formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

/** The offer with the lowest month; its terms stand for all gateways, which work about the same. */
const lightest = (offers: InstallmentOffer[]): InstallmentOffer | undefined => offers.toSorted((a, b) => a.monthly - b.monthly)[0];

/** Buying on credit under the product price: the amounts once, then the logo and name of every gateway that offers it. */
export function InstallmentNote({ offers }: { offers: InstallmentOffer[] }) {
  const offer = lightest(offers);
  if (!offer) return null;
  return (
    <section aria-label={strings.installmentTitle} className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface-raised px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <b className="text-sm">{strings.installmentFrom(formatToman(offer.monthly))}</b>
        <span className="text-xs text-fg-muted">{strings.installmentPlan(formatNumber(offer.months))}، {offer.down_payment > 0 ? strings.installmentDown(formatToman(offer.down_payment)) : strings.installmentNoDown}</span>
      </div>
      <ul aria-label={strings.installmentGateways} className="flex flex-wrap gap-x-4 gap-y-2">
        {offers.map(({ gateway, kind, icon }) => (
          <li key={kind} className="flex items-center gap-1.5 text-xs font-medium">
            <GatewayLogo gateway={{ icon, kind }} tile="mini" />
            {gateway}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One line for product cards: the lowest monthly installment. */
export function InstallmentLine({ offers }: { offers: InstallmentOffer[] }) {
  const offer = lightest(offers);
  return offer ? <p className="mt-1 text-xs text-fg-muted">{strings.installmentFrom(formatToman(offer.monthly))}</p> : null;
}
