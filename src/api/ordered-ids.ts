/** The `orderedIds` of a reorder request: a list of different ids. Null when it is anything else. */
export function readOrderedIds(body: unknown): string[] | null {
  const ids = (body as { orderedIds?: unknown } | null)?.orderedIds;
  if (!Array.isArray(ids) || ids.length === 0) return null;
  if (!ids.every((id) => typeof id === 'string' && id !== '')) return null;
  return new Set(ids).size === ids.length ? ids : null;
}
