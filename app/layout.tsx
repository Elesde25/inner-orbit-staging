import type { Metadata } from "next";
import Script from "next/script";
import SiteFooter from "@/components/SiteFooter";
import NativeAudioControls from "@/components/NativeAudioControls";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inner Orbit",
  description: "Discover the universe within.",
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="/site-footer.css?v=1" /></head>
      <body className="antialiased">{children}<NativeAudioControls/><SiteFooter/><a href="/library?ledger=1" className="native-ledger-link">Inner Ledger</a><Script src="/account-sync.js?v=3" type="module" strategy="afterInteractive" />{process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN ? <Script id="cloudflare-web-analytics" src="https://static.cloudflareinsights.com/beacon.min.js" strategy="afterInteractive" data-cf-beacon={JSON.stringify({ token: process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN })} /> : null}</body>
    </html>
  );
}
