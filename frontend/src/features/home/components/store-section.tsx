import { MapPin, Phone, Store } from "lucide-react";

import { PhoneLink } from "@/components/ui/phone-link";
import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

/** Physical store banner: a dark rounded panel with a warm glow, the address in a frosted chip and one call pill per number. */
export function StoreSection() {
  const phones = [publicEnv.NEXT_PUBLIC_CONTACT_PHONE, publicEnv.NEXT_PUBLIC_CONTACT_LANDLINE, publicEnv.NEXT_PUBLIC_CONTACT_PHONE_SECONDARY].filter((value): value is string => Boolean(value));
  const address = publicEnv.NEXT_PUBLIC_CONTACT_ADDRESS;
  if (phones.length === 0 && !address) return null;
  return (
    <section className="defer-render">
      <div className="dark relative isolate overflow-hidden rounded-[2rem] bg-surface p-7 text-fg sm:p-12">
        <span aria-hidden className="absolute -start-24 -top-24 -z-10 size-96 rounded-full bg-accent/25 blur-3xl" />
        <Store aria-hidden strokeWidth={0.8} className="absolute -end-10 -bottom-12 -z-10 size-72 -rotate-6 text-fg/5" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="flex flex-col items-start gap-5">
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold">
              <span aria-hidden className="size-2 rounded-full bg-accent" />
              {strings.storeVisitBadge}
            </span>
            <h2 className="text-3xl leading-snug font-black tracking-tight sm:text-5xl sm:leading-tight text-balance">{strings.storeVisitTitle}</h2>
            <p className="max-w-md leading-8 text-fg-muted">{strings.storeVisitText}</p>
            {address && (
              <p className="glass flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg">
                  <MapPin aria-hidden className="size-4" />
                </span>
                {address}
              </p>
            )}
          </div>
          {phones.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-bold text-fg-muted">{strings.storeVisitCall}</p>
              {phones.map((phone) => (
                <PhoneLink
                  key={phone}
                  phone={phone}
                  icon={
                    <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-fg">
                      <Phone aria-hidden className="size-5" />
                    </span>
                  }
                  className="transition-smooth glass flex h-16 w-full items-center justify-between gap-4 rounded-full ps-3 pe-7 text-2xl font-bold tracking-wide hover:border-accent hover:shadow-card sm:text-3xl"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
