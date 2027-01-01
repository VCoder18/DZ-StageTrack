import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";

import { ApiError } from "@/api/client";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError(0, error instanceof Error ? error.message : "Une erreur est survenue");
}

/**
 * Loads data on mount and whenever deps change or reload() is called.
 * Stale responses from a previous request are ignored.
 */
export function useAsyncData<T>(loader: () => Promise<T>, deps: DependencyList = []) {
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: null }));
    loaderRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState((previous) => ({ ...previous, loading: false, error: toApiError(error) }));
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  const setData = useCallback((next: T | ((previous: T | null) => T | null)) => {
    setState((previous) => ({
      ...previous,
      data:
        typeof next === "function" ? (next as (prev: T | null) => T | null)(previous.data) : next,
    }));
  }, []);

  return { data: state.data, loading: state.loading, error: state.error, reload, setData };
}
