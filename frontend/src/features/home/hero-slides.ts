import type { LucideIcon } from "lucide-react";
import { Sparkles } from "lucide-react";

/** Serializable artwork keys so slides can cross the server/client boundary. */
export type HeroArtName = "phone" | "offer" | "accessory";

export interface HeroSlide {
  title: string;
  subtitle: string;
  href: string;
  tone: "primary" | "accent";
  image?: string | null;
  /** Small label above the title. */
  eyebrow?: string;
  /** Call-to-action label. */
  cta?: string;
  /** Illustrated artwork shown when the slide has no photo. */
  icon?: HeroArtName;
}

export interface HeroPromo {
  title: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
  tone: "primary" | "accent";
}

/** Fallback slides shown while no banner is configured in the admin panel. */
export const defaultHeroSlides: HeroSlide[] = [
  { eyebrow: "موبایل", title: "گوشی‌ات را با اطمینان انتخاب کن", subtitle: "گوشی‌های اصلی با گارانتی معتبر و ارسال سریع به سراسر کشور", href: "/categories", tone: "primary", cta: "مشاهده دسته‌بندی‌ها", icon: "phone" },
  { eyebrow: "شگفت‌انگیز", title: "پیشنهادهای شگفت‌انگیز", subtitle: "تخفیف‌های ویژه روی پرفروش‌ترین کالاها", href: "/amazing", tone: "accent", cta: "دیدن تخفیف‌ها", icon: "offer" },
  { eyebrow: "لوازم جانبی", title: "هر آنچه گوشی‌ات نیاز دارد", subtitle: "قاب، گلس، شارژر، هندزفری و پاوربانک از برندهای معتبر", href: "/products", tone: "primary", cta: "خرید محصولات", icon: "accessory" },
];

/** Secondary tiles shown beside the main slider on larger screens. */
export const heroPromos: HeroPromo[] = [
  { title: "شگفت‌انگیزها", subtitle: "تخفیف‌های محدود", href: "/amazing", icon: Sparkles, tone: "accent" },
];
