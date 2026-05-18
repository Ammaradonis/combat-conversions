import { Suspense } from "react";

import localFont from "next/font/local";

import { Toaster } from "@cc/ui";

import { SkipLink } from "@/components/a11y/skip-link";
import { ServiceWorkerRegistration } from "@/components/pwa/sw-registration";

import type { Metadata, Viewport } from "next";

import "./globals.css";

import { PostHogProvider } from "@/components/posthog-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";

const displayFont = localFont({
  src: "../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "300 700",
  display: "swap",
});

const bodyFont = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

const monoFont = localFont({
  src: "../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://combatconversions.online",
  ),
  title: {
    default: "Combat Conversions — Live Before / After Portfolio",
    template: "%s · Combat Conversions",
  },
  description:
    "The only martial-arts-niche website-revamp specialist whose portfolio lets you drag the divider yourself between the real old site and the real new site.",
  keywords: [
    "martial arts website design",
    "BJJ academy website",
    "MMA gym website",
    "Muay Thai academy website",
    "Krav Maga website",
    "karate school web design",
    "martial arts website revamp",
    "San Diego web designer",
  ],
  authors: [{ name: "Combat Conversions" }],
  creator: "Combat Conversions",
  publisher: "Combat Conversions",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://combatconversions.online",
    siteName: "Combat Conversions",
    title: "Combat Conversions — Live Before / After Portfolio",
    description:
      "Live iframe comparators of every dojo revamp. Drag the divider; both sites are real.",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@combatconv",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF7" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E10" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} bg-bg font-body text-fg antialiased`}>
        <ThemeProvider defaultTheme="light">
          <SkipLink />
          <Suspense fallback={null}>
            <PostHogProvider>
              <div id="main">{children}</div>
            </PostHogProvider>
          </Suspense>
          <Toaster />
          <ServiceWorkerRegistration />
        </ThemeProvider>
      </body>
    </html>
  );
}
