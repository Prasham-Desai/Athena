'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { pageNameAt } from '@/components/ui/route-loader';
import type { VisitDevice } from '@/types/insights';

function currentDevice(): VisitDevice {
  if (!window.matchMedia('(pointer: coarse)').matches) return 'computer';
  return Math.min(window.innerWidth, window.innerHeight) < 600 ? 'phone' : 'tablet';
}

/** Counts each page opened inside the app, for the Traffic view in Analytics. */
export function VisitCounter() {
  const pathname = usePathname();

  useEffect(() => {
    // The development server uses the live database, so testing there must not count.
    if (process.env.NODE_ENV !== 'production') return;
    const page = pageNameAt(pathname);
    if (!page) return;
    void fetch('/api/visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page, device: currentDevice() }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
