import Image from "next/image";

import type { HeroArtName } from "@/features/home/hero-slides";

/** Product illustrations per slide; the first is the lead image, the others orbit it. */
const sets: Record<HeroArtName, [string, string, string]> = {
  phone: ["phone-midnight", "watch-midnight", "earbuds-starlight"],
  offer: ["charger-desert", "phone-starlight", "powerbank-titanium"],
  accessory: ["powerbank-titanium", "headphones-desert", "earbuds-starlight"],
};

const src = (name: string) => `/brand/art/${name}.png`;

/** Studio composition for slides without a photo: a lead product with two companions, no ornaments. */
export function HeroArt({ name }: { name: HeroArtName }) {
  const [lead, left, right] = sets[name];
  return (
    <div aria-hidden className="pointer-events-none absolute end-0 top-6 bottom-10 w-[46%] sm:top-8 sm:bottom-16 sm:w-1/2">
      <Image src={src(left)} alt="" width={600} height={750} className="absolute start-0 bottom-2 h-[52%] w-auto" />
      <Image src={src(right)} alt="" width={600} height={750} className="absolute end-[2%] bottom-2 h-[46%] w-auto" />
      <Image src={src(lead)} alt="" width={600} height={750} className="transition-smooth absolute start-1/2 bottom-0 h-[88%] w-auto translate-x-1/2 group-hover:scale-[1.02]" />
    </div>
  );
}
