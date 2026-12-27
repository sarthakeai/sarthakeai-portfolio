/** Keep previews embeddable while protecting the public production site. */
export function withSecurityHeaders(response: Response, request: Request, scriptPolicy?: string): Response {
  const url = new URL(request.url);
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");

  if (url.hostname === "sarthakeai.com" || url.hostname === "www.sarthakeai.com"
    || url.hostname === "sarthakeai-portfolio.officialsarthakeai.workers.dev") {
    // Does not restrict child frames: Calendly and YouTube still work normally.
    headers.set("Content-Security-Policy", "base-uri 'self'; object-src 'none'; frame-ancestors 'self'");
    headers.set("X-Frame-Options", "SAMEORIGIN");
    if (headers.get("Content-Type")?.includes("text/html")) {
      headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    }
    if (url.protocol === "https:") {
      // No includeSubDomains/preload: unrelated subdomains are outside this audit.
      headers.set("Strict-Transport-Security", "max-age=31536000");
    }
  }

  if (scriptPolicy) {
    headers.set("Content-Security-Policy", scriptPolicy);
    // Nonces belong to one response and must not be reused by a shared HTML cache.
    if (headers.get("Content-Type")?.includes("text/html")) headers.set("Cache-Control", "private, no-store");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
