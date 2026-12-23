import type { Metadata } from "next";

import { JsonLd } from "@/components/ui/json-ld";
import { getBanners, getCategoryTree, getProducts } from "@/features/catalog/api";
import { StreamedAmazing, StreamedSections } from "@/features/home/components/streamed-sections";
import { CategoriesSection } from "@/features/home/components/categories-section";
import { SupportSection } from "@/features/home/components/support-section";
import { HeroSection } from "@/features/home/components/hero-section";
import { defaultHeroSlides } from "@/features/home/hero-slides";
import { StoreSection } from "@/features/home/components/store-section";
import { publicEnv } from "@/lib/env/public";
import { navigationJsonLd, pageAlternates, siteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `${publicEnv.NEXT_PUBLIC_SITE_NAME} | فروشگاه موبایل و لوازم جانبی` },
  description: `${publicEnv.NEXT_PUBLIC_SITE_NAME}؛ فروشگاه اینترنتی موبایل و لوازم جانبی با بهترین قیمت و ارسال سریع.`,
  alternates: pageAlternates("/"),
};

/** Newest products asked for; only those with a photo become stories. */
const ARRIVALS = 10;
const STORIES = 6;

export default async function HomePage() {
  const [categories, banners, newest] = await Promise.all([getCategoryTree(), getBanners(), getProducts({ in_stock: "true", page_size: ARRIVALS })]);
  const arrivals = newest.results.filter((product) => product.cover).slice(0, STORIES);
  return (
    <div className="flex flex-col gap-12 lg:gap-14">
      {siteJsonLd().map((data, index) => (
        <JsonLd key={index} data={data} />
      ))}
      <JsonLd data={navigationJsonLd(categories)} />
      <h1 className="sr-only">{publicEnv.NEXT_PUBLIC_SITE_NAME} | فروشگاه موبایل و لوازم جانبی</h1>
      <HeroSection slides={banners.length > 0 ? banners : defaultHeroSlides} arrivals={arrivals} productCount={newest.count} />
      <StreamedAmazing />
      <CategoriesSection categories={categories} />
      <StreamedSections />
      <StoreSection />
      <SupportSection />
    </div>
  );
}
