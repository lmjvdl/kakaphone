// Texts and art of the Open Graph cards. `file` is the path under public/og, `art` names pictures in ART_DIR (first one is the main one).
import { readFileSync } from "node:fs";
import { CreditCard, FileText, MessageSquareText, Newspaper, Phone, RotateCcw, ShieldCheck, Tags, Truck, Vote } from "lucide-react";

export const ART_DIR = "../backend/apps/catalog/seed_media/category-icons";

const categories = JSON.parse(readFileSync(new URL("./categories.json", import.meta.url), "utf8"));

const pages = [
  { file: "default", eyebrow: "فروشگاه اینترنتی", title: "موبایل و لوازم جانبی", subtitle: "گوشی، شارژر، هندزفری و ساعت", art: ["mobile-phones", "bluetooth-earbuds", "smartwatches"] },
  { file: "products", eyebrow: "کاکافون", title: "همه‌ی محصولات", subtitle: "فیلتر بر اساس برند، قیمت و ویژگی", art: ["apple-iphone", "headphones", "power-banks"] },
  { file: "amazing", eyebrow: "کاکافون", title: "تخفیف‌های داغ", subtitle: "موبایل و لوازم جانبی با قیمت ویژه", art: ["xiaomi-phones"], badge: "٪" },
  { file: "categories", eyebrow: "کاکافون", title: "دسته‌بندی کالاها", subtitle: "از گوشی تا قاب، شارژر و حافظه", art: ["cases-and-covers", "memory-cards", "wall-chargers"] },
  { file: "brands", eyebrow: "کاکافون", title: "خرید بر اساس برند", subtitle: "محصولات هر برند در یک صفحه", icon: Tags },
  { file: "articles", eyebrow: "کاکافون", title: "مقالات و راهنمای خرید", subtitle: "موبایل و لوازم جانبی", icon: Newspaper },
  { file: "contact", eyebrow: "کاکافون", title: "ارتباط با ما", subtitle: "تلفن، آدرس و پیام‌رسان‌ها", icon: Phone },
  { file: "shipping", eyebrow: "راهنمای خرید", title: "هزینه و زمان ارسال", subtitle: "روش‌های ارسال و پیگیری مرسوله", icon: Truck },
  { file: "payment-methods", eyebrow: "راهنمای خرید", title: "روش‌های پرداخت", subtitle: "پرداخت آنلاین، اعتباری و اقساطی", icon: CreditCard },
  { file: "return-policy", eyebrow: "راهنمای خرید", title: "شرایط مرجوعی کالا", subtitle: "مهلت، شرایط و روش بازگرداندن کالا", icon: RotateCcw },
  { file: "privacy", eyebrow: "کاکافون", title: "حریم خصوصی", subtitle: "چه اطلاعاتی نگه می‌داریم و چرا", icon: ShieldCheck },
  { file: "terms", eyebrow: "کاکافون", title: "شرایط و قوانین", subtitle: "حقوق و تعهدات خریدار و فروشگاه", icon: FileText },
  { file: "feedback", eyebrow: "کاکافون", title: "انتقادات و پیشنهادات", subtitle: "نظر یا شکایت خود را برای ما بنویسید", icon: MessageSquareText },
  { file: "surveys", eyebrow: "کاکافون", title: "نظرسنجی‌ها", subtitle: "چند پرسش کوتاه درباره‌ی فروشگاه", icon: Vote },
];

/** Frames without a picture: the site places the real product photo or article cover on them (src/lib/og/compose.ts). */
const frames = [
  { file: "frame-product", eyebrow: "فروشگاه اینترنتی", title: "کاکافون", subtitle: "موبایل و لوازم جانبی", frame: true },
  { file: "frame-article", eyebrow: "کاکافون", title: "مقاله و راهنمای خرید", subtitle: "موبایل و لوازم جانبی", frame: true },
];

const categoryCards = categories.map(({ slug, title, parent, art }) => ({
  file: `category/${slug}`,
  eyebrow: parent ?? "دسته‌بندی کالاها",
  title,
  subtitle: "خرید آنلاین از کاکافون",
  art: [art ?? slug],
}));

export const cards = [...pages, ...frames, ...categoryCards];
