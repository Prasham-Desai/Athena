'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False on the server and while the first page hydrates, so persisted stores never cause a
 * mismatch. After that it is true from the first render: pages opened by a link show their
 * content straight away instead of flashing a loader.
 */
export function useHydration() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
