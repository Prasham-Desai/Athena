'use client';

import { useCallback } from 'react';
import { registerSharedElement } from '@/lib/shared-elements';

/**
 * Something shown on two pages that should travel between them, such as a subject's
 * illustration. `name` is `kind:id`, the same on both pages. Decorative content only.
 */
export function SharedElement({ name, className, children }: { name: string; className?: string; children: React.ReactNode }) {
  const register = useCallback((element: HTMLSpanElement | null) => (element ? registerSharedElement(name, element) : undefined), [name]);
  return <span ref={register} className={className}>{children}</span>;
}
