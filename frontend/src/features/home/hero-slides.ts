import type { HomeBanner } from "@/features/catalog/api";
import { strings } from "@/lib/strings";

export type HeroSlide = Omit<HomeBanner, "id">;

/** Whether white text and controls belong on the slide in both themes. */
export const isDarkSlide = (slide: HeroSlide | undefined): boolean => Boolean(slide?.image) || slide?.tone === "dark";

/** Plain text slide for the moment when no banner is active in the admin panel; it carries no picture. */
export const emptyHeroSlide: HeroSlide = {
  eyebrow: "", title: strings.shopAllProducts, subtitle: strings.shopAllProductsHint, cta: strings.showAll, href: "/products", tone: "dark", image: null, artwork: null,
};
