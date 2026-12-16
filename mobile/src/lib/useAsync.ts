import { useCallback, useEffect, useState } from 'react';

interface Result<T> {
  key: string;
  data: T | null;
  error: string | null;
}

/**
 * Charge une donnée asynchrone et expose { data, error, loading, reload }.
 * `deps` identifie la requête : quand ils changent, la donnée est rechargée.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: readonly unknown[] = []) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = JSON.stringify([...deps, attempt]);

  useEffect(() => {
    let cancelled = false;
    loader().then(
      (data) => !cancelled && setResult({ key, data, error: null }),
      (e: unknown) =>
        !cancelled && setResult({ key, data: null, error: e instanceof Error ? e.message : String(e) })
    );
    return () => {
      cancelled = true;
    };
    // Le chargeur est relancé uniquement quand la clé de requête change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const loading = result?.key !== key;

  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  };
}
