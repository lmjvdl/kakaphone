import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import type { ReactNode } from "react";

import { Analytics } from "@/features/analytics/components/analytics";
import { ThemeScript } from "@/components/layout/theme-script";
import { KeepFocusedFieldVisible } from "@/features/layout/keep-focused-field-visible";
import { VpnNotice } from "@/features/geo/components/vpn-notice";
import { PwaProvider } from "@/features/pwa/pwa-provider";
import { Toaster } from "@/components/ui/toaster";
import { isOutsideIran } from "@/lib/geo";
import { publicEnv } from "@/lib/env/public";
import { PWA_THEME_COLORS } from "@/lib/pwa/theme-colors";
import "@/styles/theme.css";

const estedadArabic = localFont({
  src: [{ path: "../assets/fonts/estedad/estedad-arabic-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-estedad-ar",
  display: "swap",
});

const estedadLatin = localFont({
  src: [{ path: "../assets/fonts/estedad/estedad-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-estedad-latin",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${publicEnv.NEXT_PUBLIC_SITE_NAME} | فروشگاه موبایل و لوازم جانبی`,
    template: `%s | ${publicEnv.NEXT_PUBLIC_SITE_NAME}`,
  },
  description:
    "خرید آنلاین موبایل و لوازم جانبی: گوشی، قاب و گلس، شارژر، هندزفری، پاوربانک و ساعت هوشمند با بهترین قیمت و گارانتی معتبر.",
  applicationName: publicEnv.NEXT_PUBLIC_SITE_NAME,
  appleWebApp: { capable: true, title: publicEnv.NEXT_PUBLIC_SITE_NAME, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  // Icons live in /public (never in src/app).
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: publicEnv.NEXT_PUBLIC_SITE_NAME,
    images: ["/brand/og-image.png"],
  },
  twitter: { card: "summary_large_image", images: ["/brand/twitter-image.png"] },
  verification: publicEnv.NEXT_PUBLIC_GSC_VERIFICATION ? { google: publicEnv.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: PWA_THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: PWA_THEME_COLORS.dark },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const measurementId = publicEnv.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
  const analyticsEnabled = process.env.NODE_ENV === "production" && measurementId !== "";
  return (
    <html lang="fa" dir="rtl" className={`${estedadArabic.variable} ${estedadLatin.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript nonce={nonce} />
      </head>
      <body className="antialiased">
        {children}
        <Toaster />
        <KeepFocusedFieldVisible />
        <PwaProvider />
        {analyticsEnabled && <Analytics measurementId={measurementId} nonce={nonce} />}
        {isOutsideIran(requestHeaders) && <VpnNotice />}
      </body>
    </html>
  );
}
