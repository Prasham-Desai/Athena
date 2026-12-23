import type { StoreApi } from 'zustand';

type YearItem = { academic_year_id?: string | null; academicYearId?: string | null };
type YearCache = Record<string, YearItem[]>;

function yearOf(list: YearItem[]): string | null {
  for (const item of list) {
    const yearId = item.academic_year_id || item.academicYearId;
    if (yearId) return yearId;
  }
  return null;
}

/**
 * Each store holds the list on screen plus a copy per academic year. Switching year, or opening
 * a page that loads its own data, puts the copy back on screen, so every edit has to reach it.
 * This does that in one place, instead of in every action.
 */
export function keepYearCacheInStep<
  L extends string,
  C extends string,
  S extends Record<L, YearItem[]> & Record<C, YearCache>,
>(store: Pick<StoreApi<S>, 'subscribe' | 'setState'>, listKey: L, cacheKey: C, getActiveYearId: () => string) {
  store.subscribe((state, previous) => {
    const list: YearItem[] = state[listKey];
    if (list === previous[listKey]) return;

    const cache: YearCache = state[cacheKey];
    const activeYearId = getActiveYearId();
    if (cache[activeYearId] === list) return;

    const yearId = yearOf(list) ?? activeYearId;
    // No copy yet means that year hasn't loaded. Making one now would stop it from loading.
    const nextCache = cache[yearId] ? { ...cache, [yearId]: list } : cache;

    if (yearId === activeYearId) {
      if (nextCache !== cache) store.setState({ [cacheKey]: nextCache } as Partial<S>);
      return;
    }

    // A failed save from the year just left is being undone. Undo it in that year's copy and
    // leave the year on screen alone.
    store.setState({ [cacheKey]: nextCache, [listKey]: cache[activeYearId] ?? [] } as Partial<S>);
  });
}
