import Image from "next/image";

import type { HeroArtName } from "@/features/home/hero-slides";

/** Product illustrations per slide; the first is the lead image, the others orbit it. */
const sets: Record<HeroArtName, [string, string, string]> = {
  phone: ["phone-graphite", "watch-graphite", "earbuds-ocean"],
  offer: ["charger-rose", "phone-ocean", "powerbank-sand"],
  accessory: ["powerbank-sand", "earbuds-ocean", "charger-rose"],
};

const src = (name: string) => `/brand/art/${name}.png`;

/** Decorative composition for slides without a photo: a big lead product and two smaller ones tucked behind. */
export function HeroArt({ name }: { name: HeroArtName }) {
  const [lead, left, right] = sets[name];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 start-0 hidden w-1/2 md:block">
      <Image src={src(left)} alt="" width={600} height={750} className="absolute start-[2%] bottom-4 h-[62%] w-auto -rotate-6 opacity-90" />
      <Image src={src(right)} alt="" width={600} height={750} className="absolute start-[40%] bottom-2 h-[56%] w-auto rotate-6 opacity-90" />
      <Image src={src(lead)} alt="" width={600} height={750} className="transition-smooth absolute start-[18%] bottom-0 h-[94%] w-auto group-hover:scale-[1.03]" />
    </div>
  );
}
