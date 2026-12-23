import { Mail, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { publicEnv } from "@/lib/env/public";
import { PhoneLink } from "@/components/ui/phone-link";
import { buildSocialLinks } from "@/features/layout/footer/footer-data";
import { SocialIcons } from "@/features/layout/footer/social-icons";

const CONTACT_BOX = "transition-smooth h-10 min-w-0 rounded-xl border border-border px-3 text-xs text-fg-muted hover:border-fg hover:text-fg md:h-9";

/** Brand block: logo with the social links, one descriptive sentence and the contact details. */
export function FooterBrand() {
  const name = publicEnv.NEXT_PUBLIC_SITE_NAME;
  const phones = [
    publicEnv.NEXT_PUBLIC_CONTACT_LANDLINE,
    publicEnv.NEXT_PUBLIC_CONTACT_PHONE,
    publicEnv.NEXT_PUBLIC_CONTACT_PHONE_SECONDARY,
  ].filter((value): value is string => Boolean(value));
  const email = publicEnv.NEXT_PUBLIC_CONTACT_EMAIL;
  const address = publicEnv.NEXT_PUBLIC_CONTACT_ADDRESS;
  const postalCode = publicEnv.NEXT_PUBLIC_CONTACT_POSTAL_CODE;
  const socials = buildSocialLinks({
    instagram: publicEnv.NEXT_PUBLIC_SOCIAL_INSTAGRAM,
    telegram: publicEnv.NEXT_PUBLIC_SOCIAL_TELEGRAM,
    whatsapp: publicEnv.NEXT_PUBLIC_SOCIAL_WHATSAPP,
    linkedin: publicEnv.NEXT_PUBLIC_SOCIAL_LINKEDIN,
  });
  return (
    <div className="grid gap-3 md:grid-cols-2 md:gap-x-10 lg:grid-cols-1">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2" aria-label={name}>
            <Image src="/brand/logo-mark-on-dark.png" alt="" width={32} height={32} />
            <span className="text-base font-black">{name}</span>
          </Link>
          <SocialIcons links={socials} />
        </div>
        <p className="text-xs leading-6 text-fg-muted">
          فروشگاه اینترنتی گوشی موبایل و لوازم جانبی از برندهای معتبر، با قیمت شفاف و ارسال به سراسر کشور.
        </p>
      </div>
      <address className="grid grid-cols-2 gap-2 not-italic">
        {phones.map((phone) => <PhoneLink key={phone} phone={phone} className={CONTACT_BOX} />)}
        {email && (
          <a href={`mailto:${email}`} dir="ltr" className={`${CONTACT_BOX} col-span-2 flex items-center justify-start gap-2 text-left`}>
            <Mail aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{email}</span>
          </a>
        )}
        {address && (
          <p className="col-span-2 flex items-start gap-2 text-xs leading-6 text-fg-muted">
            <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
            <span>{address}{postalCode && <> · کد پستی: <bdi>{postalCode}</bdi></>}</span>
          </p>
        )}
      </address>
    </div>
  );
}
