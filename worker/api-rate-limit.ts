export type ApiRateLimiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

const LIMITED_PATHS = new Set([
  "/api/calendly-availability",
  "/api/youtube-latest",
  "/_vinext/image",
]);

/** Limit public endpoints that spend third-party API quota or compute, before routing. */
export async function limitPublicApi(request: Request, limiter?: ApiRateLimiter): Promise<Response | null> {
  let path = new URL(request.url).pathname;
  try { path = decodeURIComponent(path).replace(/\/+$/, ""); } catch { return null; }
  if (!LIMITED_PATHS.has(path)) return null;

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" },
    });
  }

  const production = ["sarthakeai.com", "www.sarthakeai.com", "sarthakeai-portfolio.officialsarthakeai.workers.dev"]
    .includes(new URL(request.url).hostname);
  // This header is supplied/overwritten by Cloudflare, never X-Forwarded-For.
  const ip = request.headers.get("CF-Connecting-IP");
  if (!production && (!limiter || !ip)) return null;
  const unavailable = () => Response.json({ error: "Service temporarily unavailable" }, {
    status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" },
  });
  if (!limiter || !ip) return unavailable();
  try {
    // One busy feature must not exhaust the other feature's shared-IP budget.
    const { success } = await limiter.limit({ key: `sarthakeai-public-api:${path}:${ip}` });
    return success ? null : Response.json({ error: "Too many requests. Please try again shortly." }, {
      status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  } catch {
    return unavailable();
  }
}
