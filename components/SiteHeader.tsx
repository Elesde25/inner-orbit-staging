"use client";

import { usePathname } from "next/navigation";

export default function SiteHeader({ markup }: { markup: string }) {
  // Remount on native client navigation so the current destination is refreshed.
  return <div key={usePathname()} suppressHydrationWarning style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />;
}
