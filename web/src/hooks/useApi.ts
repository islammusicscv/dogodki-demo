import { useEffect, useState } from 'react';
import { apiGet } from '../api/client';

// Exactly one of three states at a time. A discriminated union: `status` tells
// TypeScript which fields exist, so `data` cannot be read before it arrived.
export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; data: T };

// Load `path` by hand: fetch + three UI states + cancel on change.
// (React Query does all of this for us — see api/queries.ts.)
export function useApi<T>(path: string): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    apiGet<T>(path, { signal: controller.signal })
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        // Cancelled because `path` changed or the page closed: not an error,
        // and this old response must not overwrite the newer one.
        if (controller.signal.aborted) return;
        setState({ status: 'error', error });
      });

    // Cleanup (FE 2): runs before the next request and on unmount.
    return () => controller.abort();
  }, [path]);

  return state;
}
