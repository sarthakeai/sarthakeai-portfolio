export function documentPolicy(nonce: string, protectFraming = true): string {
  return [
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'self' https://www.youtube.com https://s.ytimg.com`,
    "script-src-attr 'none'", "base-uri 'self'", "object-src 'none'",
    ...(protectFraming ? ["frame-ancestors 'self'"] : []),
  ].join("; ");
}

export function isProductionHost(host: string): boolean {
  return ["sarthakeai.com", "www.sarthakeai.com", "sarthakeai-portfolio.officialsarthakeai.workers.dev"].includes(host);
}
