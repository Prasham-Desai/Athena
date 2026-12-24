import { useCallback, useEffect, useState } from 'react';

/** The last answer for each address, so a page shows it at once on the next visit while it reloads. */
const answers = new Map<string, unknown>();

interface Result {
  url: string | null;
  failed: boolean;
  data: unknown;
}

/** Loads one read-only API address; `null` loads nothing. */
export function useApi<T>(url: string | null) {
  const [result, setResult] = useState<Result>({ url: null, failed: false, data: undefined });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(url, { signal: abort.signal });
        if (!response.ok) throw new Error(`${url} answered ${response.status}`);
        const { data } = (await response.json()) as { data: T };
        answers.set(url, data);
        setResult({ url, failed: false, data });
      } catch {
        if (!abort.signal.aborted) setResult({ url, failed: true, data: undefined });
      }
    })();
    return () => abort.abort();
  }, [url, attempt]);

  const retry = useCallback(() => {
    setResult({ url: null, failed: false, data: undefined });
    setAttempt((n) => n + 1);
  }, []);

  const isAnswered = result.url === url;
  const data = (isAnswered && !result.failed ? result.data : url ? answers.get(url) : undefined) as T | undefined;
  const failed = url !== null && isAnswered && result.failed && data === undefined;
  return { data, failed, isLoading: url !== null && data === undefined && !failed, retry };
}
