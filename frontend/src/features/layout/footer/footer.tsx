import Link from "next/link";

import { publicEnv } from "@/lib/env/public";
import type { CategoryNode, ProductListItem } from "@/features/catalog/schemas";
import type { PaymentGateway } from "@/features/checkout/schemas";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BackToTop } from "@/features/layout/footer/back-to-top";
import { FooterBrand } from "@/features/layout/footer/footer-brand";
import { FooterColumn } from "@/features/layout/footer/footer-column";
import { buildFooterColumns, legalLinks } from "@/features/layout/footer/footer-data";
import { FooterPayments } from "@/features/layout/footer/footer-payments";
import { FooterTrust } from "@/features/layout/footer/footer-trust";

const yearFormat = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", timeZone: "Asia/Tehran" });

interface FooterProps {
  categories: CategoryNode[];
  bestSellers: ProductListItem[];
  gateways: PaymentGateway[];
}

/** Compact site footer: promises, brand and links, payment marks, legal line. */
export function Footer({ categories, bestSellers, gateways }: FooterProps) {
  const columns = buildFooterColumns(categories, bestSellers);
  return (
    <footer className="dark mt-10 overflow-hidden bg-surface text-fg lg:mt-12">
      <div className="page-container flex flex-col gap-5 pt-5 pb-28 lg:pb-4">
        <FooterTrust />
        <div className="grid gap-5 lg:grid-cols-[20rem_1fr] lg:gap-14">
          <FooterBrand />
          <nav aria-label="پیوندهای فروشگاه" className="grid border-t border-border md:auto-cols-fr md:grid-flow-col md:gap-6 md:border-0">
            {columns.map((column) => <FooterColumn key={column.id} column={column} />)}
          </nav>
        </div>
        <FooterPayments enamad={publicEnv.NEXT_PUBLIC_ENAMAD_URL} gateways={gateways} />
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 text-[0.7rem] text-fg-muted lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <p>© {yearFormat.format(new Date())} {publicEnv.NEXT_PUBLIC_SITE_NAME} — تمامی حقوق محفوظ است.</p>
            <div className="flex items-center gap-2">
              <div className="lg:hidden"><ThemeToggle /></div>
              <BackToTop />
            </div>
          </div>
          <nav aria-label="قوانین و مقررات">
            <ul className="flex flex-wrap gap-x-4">
              {legalLinks.map((link) => (
                <li key={link.href}><Link href={link.href} className="transition-smooth inline-flex min-h-9 items-center hover:text-fg">{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
