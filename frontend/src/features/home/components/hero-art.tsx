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
    <div aria-hidden className="pointer-events-none relative mb-2 h-44 w-full min-[400px]:h-52 md:absolute md:top-2 md:bottom-12 md:start-0 md:mb-0 md:h-auto md:w-1/2">
      <Image src={src(left)} alt="" width={600} height={750} className="absolute start-[6%] bottom-2 h-[58%] md:start-0 w-auto" />
      <Image src={src(right)} alt="" width={600} height={750} className="absolute start-[52%] bottom-2 h-[52%] md:start-[44%] w-auto" />
      <Image src={src(lead)} alt="" width={600} height={750} className="transition-smooth absolute start-[24%] bottom-0 h-[92%] md:start-[14%] w-auto group-hover:scale-[1.02]" />
    </div>
  );
}
