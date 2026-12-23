'use client';

import { useState } from 'react';

/**
 * The class that fades content in when it takes the place of a loader. Empty when the data was
 * there from the start, so content never fades twice.
 */
export function useSettle(loading: boolean) {
  const [waited, setWaited] = useState(loading);
  if (loading && !waited) setWaited(true);
  return waited && !loading ? 'animate-fade' : '';
}
