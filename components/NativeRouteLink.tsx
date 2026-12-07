'use client';

import type { MouseEvent, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export default function NativeRouteLink({
  href,
  children,
}: {
  href: '/library' | '/alchemy' | '/comparison';
  children: ReactNode;
}) {
  const router = useRouter();

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.currentTarget.target && event.currentTarget.target !== '_self') return;
    event.preventDefault();
    router.push(href);
  }

  return <a href={href} onClick={navigate}>{children}</a>;
}
