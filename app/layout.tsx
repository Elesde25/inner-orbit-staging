import type { Metadata } from "next";
import Script from "next/script";
import SiteHeader from "@/components/SiteHeader";
import GardenExcluded from "@/components/GardenExcluded";
import shell from "../public/index.html?raw";
import { extractSiteHeader } from "@/lib/site-header.mjs";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://inner-orbit-source-review.eternity-ai-8474.chatgpt.site";

export const metadata: Metadata = {
  title: {
    default: "Inner Orbit — The universe within you",
    template: "%s | Inner Orbit",
  },
  description: "Explore your birth chart, discover numerology, and make time for reflection with tarot, guided practices, and the Celestial Library.",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Inner Orbit",
    title: "Inner Orbit — The universe within you",
    description: "An immersive journey into astrology, numerology, and the extraordinary potential within you.",
    images: [
      {
        url: `${siteUrl}/assets/celestial-panorama.webp`,
        width: 1920,
        height: 1080,
        alt: "Inner Orbit — Celestial gateway",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inner Orbit — The universe within you",
    description: "An immersive journey into astrology, numerology, and the extraordinary potential within you.",
    images: [`${siteUrl}/assets/celestial-panorama.webp`],
  },
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
  icons: {
    icon: "/assets/favicon.svg",
    shortcut: "/assets/favicon.svg",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Inner Orbit",
  url: siteUrl,
  description: "An immersive journey into astrology, numerology, and the extraordinary potential within you.",
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}/library?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <GardenExcluded>
          <script src="/site-header.js?v=profile-settings-1" defer />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </GardenExcluded>
      </head>
      <body className="antialiased">
        <link rel="stylesheet" href="/site-header.css?v=45" precedence="default" />
        <GardenExcluded><SiteHeader markup={extractSiteHeader(shell)} /></GardenExcluded>
        {children}
        <GardenExcluded>
          <SiteFooter />
          <link rel="stylesheet" href="/activity-share.css" />
          <Script src="/activity-share.js?v=tarot-1" strategy="afterInteractive" />
          <Script src="/account-sync.js?v=3" type="module" strategy="afterInteractive" />
          {process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN ? (
            <Script
              id="cloudflare-web-analytics"
              src="https://static.cloudflareinsights.com/beacon.min.js"
              strategy="afterInteractive"
              data-cf-beacon={JSON.stringify({ token: process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN })}
            />
          ) : null}
        </GardenExcluded>
      </body>
    </html>
  );
}
