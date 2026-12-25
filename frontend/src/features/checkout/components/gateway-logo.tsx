import { CreditCard } from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/cn";
import { mediaUrl } from "@/lib/media";
import type { PaymentGatewayOption } from "@/features/checkout/schemas";

/** Bundled logos for gateways whose image was not uploaded in the admin. */
const BUNDLED_LOGOS: Record<string, string> = {
  digipay: "/brand/digipay.svg",
  salampay: "/brand/salampay.svg",
  zarinpal: "/brand/zarinpal.svg",
  zibal: "/brand/zibal.svg",
  sadad: "/brand/sadad.svg",
};

const TILES = {
  default: "h-12 w-16 rounded-xl border border-border bg-surface text-fg-muted",
  /** Beside a gateway's name in a line of text. */
  mini: "h-7 w-9 rounded-lg border border-border bg-on-scrim text-surface [&>img]:p-0.5",
  /** Light plate for the dark footer, where dark logos would disappear; multiply melts the white box some logos carry. */
  plate: "h-14 w-full rounded-2xl bg-on-scrim text-surface [&>img]:p-2.5 [&>img]:mix-blend-multiply",
} as const;

/** Logo of a payment method on a small tile; a card glyph when there is no image at all. */
export function GatewayLogo({ gateway, tile = "default" }: { gateway: Pick<PaymentGatewayOption, "icon" | "kind">; tile?: keyof typeof TILES }) {
  const src = mediaUrl(gateway.icon) ?? BUNDLED_LOGOS[gateway.kind];
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden", TILES[tile])}>
      {src ? <Image src={src} alt="" fill sizes="64px" unoptimized className="object-contain p-1.5" /> : <CreditCard aria-hidden className="size-5" strokeWidth={1.5} />}
    </span>
  );
}
