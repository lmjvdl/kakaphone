import Link from "next/link";

import { cn } from "@/lib/cn";
import { EnamadSeal } from "@/features/layout/footer/enamad-seal";
import type { EnamadBadge } from "@/features/layout/footer/footer-data";

/** Official seal with a roomy card of its own, so the trust mark is easy to spot. */
function EnamadCard({ badge }: { badge: EnamadBadge }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-border bg-surface p-4">
      <EnamadSeal badge={badge} size="large" />
      <span className="text-xs font-medium text-fg-muted">نماد اعتماد الکترونیکی</span>
    </div>
  );
}

interface InstallmentGateway {
  kind: string;
  name: string;
  logo: string;
  width: number;
  height: number;
  /** Size and backdrop of the logo; the marks have different proportions. */
  logoClass: string;
}

/** Gateways that offer credit and installments, advertised in the footer. */
const INSTALLMENT_GATEWAYS: InstallmentGateway[] = [
  { kind: "digipay", name: "دیجی‌پی", logo: "/brand/digipay.svg", width: 78, height: 20, logoClass: "h-10 w-auto rounded-xl bg-fg p-2" },
  { kind: "salampay", name: "سلام‌پی", logo: "/brand/salampay.svg", width: 92, height: 40, logoClass: "h-10 w-auto" },
];

/** Tells shoppers they can pay in installments or on credit through a gateway. */
function InstallmentCard({ gateway }: { gateway: InstallmentGateway }) {
  return (
    <Link href="/payment-methods" className="transition-smooth flex items-center gap-3 rounded-card border border-border bg-surface p-4 hover:border-primary">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={gateway.logo} alt={gateway.name} width={gateway.width} height={gateway.height} className={cn("shrink-0", gateway.logoClass)} />
      <span className="min-w-0">
        <b className="block text-sm">پرداخت اعتباری و اقساطی</b>
        <span className="mt-0.5 block text-xs leading-5 text-fg-muted">خرید با اعتبار و اقساط از طریق درگاه {gateway.name}</span>
      </span>
    </Link>
  );
}

interface FooterBadgesProps {
  enamad: string | undefined;
  badge: EnamadBadge | null;
  /** Kinds of the gateways customers can actually pay with right now. */
  gatewayKinds: string[];
}

/** Trust and payment marks row of the footer. */
export function FooterBadges({ enamad, badge, gatewayKinds }: FooterBadgesProps) {
  const installments = INSTALLMENT_GATEWAYS.filter(({ kind }) => gatewayKinds.includes(kind));
  if (!enamad && installments.length === 0) return null;
  return (
    <section aria-label="نمادهای اعتماد و پرداخت" className="flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:flex-wrap sm:items-center">
      {installments.map((gateway) => <InstallmentCard key={gateway.kind} gateway={gateway} />)}
      {badge ? (
        <EnamadCard badge={badge} />
      ) : (
        enamad && (
          <a href={enamad} target="_blank" rel="noopener noreferrer" className="transition-smooth flex items-center justify-center rounded-card border border-border bg-surface p-4 text-sm font-medium hover:border-primary">
            نماد اعتماد الکترونیکی
          </a>
        )
      )}
    </section>
  );
}
