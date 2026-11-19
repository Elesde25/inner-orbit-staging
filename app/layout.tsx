import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inner Orbit",
  description: "Discover the universe within.",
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
      <body className="antialiased">{children}<a href="/library?ledger=1" className="native-ledger-link">Inner Ledger</a></body>
    </html>
  );
}
