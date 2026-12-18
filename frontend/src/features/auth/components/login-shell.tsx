import { BadgePercent, Headset, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

const benefits = [
  { icon: ShieldCheck, text: strings.benefitOriginal },
  { icon: Truck, text: strings.benefitShipping },
  { icon: BadgePercent, text: strings.benefitDiscount },
  { icon: Headset, text: strings.benefitSupport },
] as const;

function BrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-primary p-10 text-primary-fg lg:flex">
      <span aria-hidden className="bg-dots pointer-events-none absolute inset-0 opacity-10" />
      <div className="relative flex items-center gap-3">
        <Image src="/brand/logo-mark-on-dark.png" alt="" width={44} height={44} className="rounded-lg dark:hidden" />
        <Image src="/brand/logo-mark.png" alt="" width={44} height={44} className="hidden rounded-lg dark:block" />
        <span className="text-xl font-black">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
      </div>
      <div className="relative flex flex-col gap-3">
        <h2 className="text-2xl leading-10 font-black">{strings.loginPanelTitle}</h2>
        <p className="max-w-sm text-sm leading-7 opacity-85">{strings.loginPanelText}</p>
      </div>
      <ul className="relative flex flex-col gap-3">
        {benefits.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm font-medium">
            <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-fg">
              <Icon aria-hidden className="size-4.5" />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Two-pane login layout: the form on one side, a brand/benefits panel on wide screens. */
export function LoginShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-card border border-border bg-surface-raised shadow-card lg:grid-cols-2">
      <div className="flex flex-col justify-center gap-6 p-6 sm:p-10">
        <div className="flex items-center gap-2.5 lg:hidden">
          <Image src="/brand/logo-mark.png" alt="" width={36} height={36} className="dark:hidden" />
          <Image src="/brand/logo-mark-on-dark.png" alt="" width={36} height={36} className="hidden dark:block" />
          <span className="text-lg font-black text-primary-ink">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
        </div>
        {children}
      </div>
      <BrandPanel />
    </div>
  );
}
