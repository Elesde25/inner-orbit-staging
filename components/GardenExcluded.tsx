'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export default function GardenExcluded({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname?.replace(/\/$/, '') === '/garden-of-wonder' ? null : children;
}
