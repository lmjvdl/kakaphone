import { CreditCard, Headset, PackageCheck, Tag } from "lucide-react";

const items = [
  { icon: CreditCard, title: "پرداخت امن آنلاین" },
  { icon: PackageCheck, title: "ارسال با کد رهگیری" },
  { icon: Tag, title: "قیمت و تخفیف شفاف" },
  { icon: Headset, title: "پشتیبانی تیکتی" },
] as const;

/** What the shop actually promises, as one quiet line of small marks. */
export function FooterTrust() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-border pb-5 text-xs font-medium sm:flex sm:justify-between">
      {items.map(({ icon: Icon, title }) => (
        <li key={title} className="flex items-center gap-2">
          <Icon aria-hidden className="size-4 shrink-0 text-accent" />
          {title}
        </li>
      ))}
    </ul>
  );
}
