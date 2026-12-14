import { useEffect, useState } from 'react';

// Runs a request and keeps its state: { loading, data, error }.
// deps: when they change, the request runs again (for example a new id in the URL).
export function useApi(request, deps) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let alive = true;
    request()
      .then((data) => alive && setState({ key, data, error: null }))
      .catch((error) => alive && setState({ key, data: null, error }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Until the answer for the current deps arrives, report "loading",
  // so a page never shows the previous page's data for a new id.
  if (state.key !== key) return { loading: true, data: null, error: null };
  return { loading: false, data: state.data, error: state.error };
}
