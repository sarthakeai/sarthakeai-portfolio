/** One request at a time, with bounded waiting and server-directed backoff. */
export function createAvailabilityRequest(fetcher = fetch, now = Date.now) {
  let pending = null;
  let retryAt = 0;
  return (url) => {
    if (pending) return pending;
    if (now() < retryAt) return Promise.resolve(null);
    pending = (async () => {
      const response = await fetcher(url, {
        cache: "no-store", headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
      });
      if (response.status === 429 || response.status === 503) {
        const header = response.headers.get("Retry-After");
        const seconds = header && /^\d+$/.test(header) ? Number(header) : 60;
        retryAt = now() + Math.min(300, Math.max(1, seconds)) * 1000;
      }
      if (!response.ok) throw new Error("Calendly availability request failed");
      const payload = await response.json();
      if (!Number.isInteger(payload.availableSlots) || payload.availableSlots < 0) {
        throw new Error("Calendly availability response was invalid");
      }
      return payload.availableSlots;
    })().finally(() => { pending = null; });
    return pending;
  };
}
