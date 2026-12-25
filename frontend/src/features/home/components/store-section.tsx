import { MapPin } from "lucide-react";

import { PhoneLink } from "@/components/ui/phone-link";
import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

/** Physical store in one slim strip: where it is, and a call button per number. */
export function StoreSection() {
  const phones = [publicEnv.NEXT_PUBLIC_CONTACT_PHONE, publicEnv.NEXT_PUBLIC_CONTACT_LANDLINE, publicEnv.NEXT_PUBLIC_CONTACT_PHONE_SECONDARY].filter((value): value is string => Boolean(value));
  const address = publicEnv.NEXT_PUBLIC_CONTACT_ADDRESS;
  if (phones.length === 0 && !address) return null;
  return (
    <section aria-labelledby="store-visit" className="flex flex-col gap-4 rounded-3xl border border-border bg-surface-raised p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-fg">
          <MapPin aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id="store-visit" className="text-base font-black">{strings.storeVisitTitle}</h2>
          {address && <p className="mt-0.5 text-sm leading-6 text-fg-muted">{address}</p>}
        </div>
      </div>
      {phones.length > 0 && (
        <ul aria-label={strings.storeVisitCall} className="flex shrink-0 flex-wrap gap-2">
          {phones.map((phone) => (
            <li key={phone} className="flex-1 lg:flex-none">
              <PhoneLink phone={phone} className="transition-smooth h-11 justify-center whitespace-nowrap rounded-full border border-border px-4 text-sm font-bold hover:border-accent hover:text-signal-ink active:scale-95" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
