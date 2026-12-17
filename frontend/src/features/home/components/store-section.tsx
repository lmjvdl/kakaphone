import { MapPin, Phone } from "lucide-react";

import { PhoneLink } from "@/components/ui/phone-link";
import { SectionHeader } from "@/components/ui/section-header";
import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

/** Physical store block: a sunken plate with the address in small print and the phone numbers set large. */
export function StoreSection() {
  const phones = [publicEnv.NEXT_PUBLIC_CONTACT_PHONE, publicEnv.NEXT_PUBLIC_CONTACT_PHONE_SECONDARY].filter((value): value is string => Boolean(value));
  const address = publicEnv.NEXT_PUBLIC_CONTACT_ADDRESS;
  if (phones.length === 0 && !address) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.storeVisitTitle} index="۰۶" />
      <div className="grid gap-10 rounded-3xl border border-border bg-surface-sunken p-6 sm:p-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="max-w-md leading-8 text-fg-muted">{strings.storeVisitText}</p>
          {address && (
            <p className="flex items-start gap-2 text-sm font-bold">
              <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-signal-ink" />
              {address}
            </p>
          )}
        </div>
        {phones.length > 0 && (
          <div className="flex flex-col gap-2 lg:items-end">
            <p className="flex items-center gap-2 text-xs font-bold text-fg-muted">
              <Phone aria-hidden className="size-3.5" />
              {strings.storeVisitCall}
            </p>
            {phones.map((phone) => (
              <PhoneLink key={phone} phone={phone} icon={<span aria-hidden />} className="transition-smooth w-fit text-3xl font-bold tracking-normal hover:text-signal-ink sm:text-4xl" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
