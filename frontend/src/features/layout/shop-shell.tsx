import type { ReactNode } from "react";

import { hasSession } from "@/features/auth/lib/session-state";
import { CartAddedPrompt } from "@/features/cart/components/cart-added-prompt";
import { CartProvider } from "@/features/cart/components/cart-provider";
import { getBestSellers, getCategoryTree } from "@/features/catalog/api";
import { BottomNav } from "@/features/layout/bottom-nav";
import { getPaymentGateways } from "@/features/checkout/api/gateways";
import { Footer } from "@/features/layout/footer/footer";
import { Header } from "@/features/layout/header";
import { VisitedTrail } from "@/features/layout/visited-trail";

/** Page chrome: header, content, footer and the mobile glass bar. */
export async function ShopShell({ children }: { children: ReactNode }) {
  const [categories, bestSellers, gateways, authenticated] = await Promise.all([getCategoryTree(), getBestSellers(), getPaymentGateways(), hasSession()]);
  return (
    <CartProvider authenticated={authenticated}>
      <Header categories={categories} />
      <main className="animate-fade-up page-container min-w-0 py-1">
        <VisitedTrail />
        {children}
      </main>
      <Footer categories={categories} bestSellers={bestSellers} digipay={gateways.some((gateway) => gateway.kind === "digipay")} />
      <BottomNav />
      <CartAddedPrompt />
    </CartProvider>
  );
}
