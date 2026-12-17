import { MapPin, Phone } from "lucide-react";

import { PhoneLink } from "@/components/ui/phone-link";
import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

/** Big orange block that points local shoppers to the physical store: address and tap-to-call numbers. */
export function StoreSection() {
  const phones = [publicEnv.NEXT_PUBLIC_CONTACT_PHONE, publicEnv.NEXT_PUBLIC_CONTACT_PHONE_SECONDARY].filter((value): value is string => Boolean(value));
  const address = publicEnv.NEXT_PUBLIC_CONTACT_ADDRESS;
  if (phones.length === 0 && !address) return null;
  return (
    <section className="defer-render grid gap-8 rounded-card bg-primary p-6 text-primary-fg sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
      <div className="flex flex-col gap-4">
        <h2 className="text-4xl leading-tight font-black tracking-tight sm:text-6xl">{strings.storeVisitTitle}</h2>
        <p className="max-w-md leading-8 opacity-85">{strings.storeVisitText}</p>
        {address && (
          <p className="flex items-start gap-2 text-sm font-bold">
            <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
            {address}
          </p>
        )}
      </div>
      {phones.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-sm font-bold opacity-85">
            <Phone aria-hidden className="size-4" />
            {strings.storeVisitCall}
          </p>
          {phones.map((phone) => (
            <PhoneLink key={phone} phone={phone} icon={<span aria-hidden />} className="transition-smooth w-fit text-3xl font-black tracking-tight hover:opacity-70 sm:text-5xl" />
          ))}
        </div>
      )}
    </section>
  );
}
