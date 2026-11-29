import { useEffect, useState } from "react";

const idle = { status: "idle", data: null, error: null };
const loading = { status: "loading", data: null, error: null };

// A small request hook: the caller owns a memoized `request` function, so the
// effect has an exact dependency list. Loading is derived from whether the
// stored result still matches the current request/retry key; this avoids a
// synchronous setState in the effect body. Every run gets its own
// AbortController and an `active` flag, which prevents late responses after a
// param change, retry or unmount (StrictMode included).
export function useFetch(request, { enabled = true, retryKey = 0 } = {}) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    Promise.resolve()
      .then(() => request(controller.signal))
      .then((data) => {
        if (!active) return;
        setResult({
          request,
          retryKey,
          status: "success",
          data,
          error: null,
        });
      })
      .catch((error) => {
        if (!active || error?.name === "CanceledError") return;
        setResult({
          request,
          retryKey,
          status: "error",
          data: null,
          error,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [request, enabled, retryKey]);

  if (!enabled) {
    return idle;
  }

  if (!result || result.request !== request || result.retryKey !== retryKey) {
    return loading;
  }

  return { status: result.status, data: result.data, error: result.error };
}
