/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { withSecurityHeaders } from "./security-headers";
import { limitPublicApi, type ApiRateLimiter } from "./api-rate-limit";
import { documentPolicy, isProductionHost } from "./document-policy";

interface Env {
  ASSETS: Fetcher;
  PUBLIC_API_RATE_LIMITER?: ApiRateLimiter;
  SECURITY_CSP_PREVIEW?: string;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

const VIDEO_PATH_PATTERN = /^\/work\/.+\.mp4$/i;
const SINGLE_BYTE_RANGE_PATTERN = /^bytes=(\d*)-(\d*)$/i;
const ALLOWED_SITE_METHODS = new Set(["GET", "HEAD", "POST", "OPTIONS"]);
const MAX_URL_LENGTH = 2048;
const MAX_RANGE_HEADER_LENGTH = 64;

function methodNotAllowed(allow: string) {
  return new Response("Method Not Allowed", {
    status: 405,
    headers: { Allow: allow, "Cache-Control": "no-store" },
  });
}

function rangeNotSatisfiable(totalLength: number) {
  return new Response(null, {
    status: 416,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes */${totalLength}`,
    },
  });
}

async function serveVideoAsset(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return methodNotAllowed("GET, HEAD");
  }

  const rangeHeader = request.headers.get("Range");
  let parsedRange: RegExpExecArray | null = null;
  if (rangeHeader !== null) {
    const trimmed = rangeHeader.trim();
    if (trimmed.length > MAX_RANGE_HEADER_LENGTH) return rangeNotSatisfiable(0);
    parsedRange = SINGLE_BYTE_RANGE_PATTERN.exec(trimmed);
    if (!parsedRange || (!parsedRange[1] && !parsedRange[2])) return rangeNotSatisfiable(0);
  }

  const assetResponse = await env.ASSETS.fetch(request);

  if (!assetResponse.ok || assetResponse.status === 206) {
    const headers = new Headers(assetResponse.headers);
    headers.set("Accept-Ranges", "bytes");
    return new Response(request.method === "HEAD" ? null : assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  }

  if (!parsedRange) {
    const headers = new Headers(assetResponse.headers);
    headers.set("Accept-Ranges", "bytes");
    return new Response(request.method === "HEAD" ? null : assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  }

  const assetBytes = await assetResponse.arrayBuffer();
  const totalLength = assetBytes.byteLength;
  if (totalLength === 0) return rangeNotSatisfiable(0);

  const [, startText, endText] = parsedRange;

  let start: number;
  let end: number;
  if (!startText) {
    const suffixLength = Number(endText);
    if (!Number.isInteger(suffixLength) || suffixLength <= 0) return rangeNotSatisfiable(totalLength);
    start = Math.max(0, totalLength - suffixLength);
    end = totalLength - 1;
  } else {
    start = Number(startText);
    end = endText ? Number(endText) : totalLength - 1;
  }

  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= totalLength || end < start) {
    return rangeNotSatisfiable(totalLength);
  }
  end = Math.min(end, totalLength - 1);

  const headers = new Headers(assetResponse.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", `bytes ${start}-${end}/${totalLength}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(assetBytes.slice(start, end + 1), {
    status: 206,
    headers,
  });
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const site = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.hostname === "www.sarthakeai.com" || (url.hostname === "sarthakeai.com" && url.protocol !== "https:")) {
      url.protocol = "https:";
      url.hostname = "sarthakeai.com";
      return Response.redirect(url.toString(), 301);
    }

    if (VIDEO_PATH_PATTERN.test(url.pathname)) {
      return serveVideoAsset(request, env);
    }

    if (url.pathname === "/_vinext/image") {
      if (request.method !== "GET" && request.method !== "HEAD") return methodNotAllowed("GET, HEAD");
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    const response = await handler.fetch(request, env, ctx);
    if (
      url.pathname === "/" &&
      request.method === "GET" &&
      response.headers.get("Content-Type")?.includes("text/html")
    ) {
      const html = await response.text();
      const normalized = html
        .replace('<link rel="canonical" href="https://sarthakeai.com"/>', '<link rel="canonical" href="https://sarthakeai.com/"/>')
        .replace('<meta property="og:url" content="https://sarthakeai.com"/>', '<meta property="og:url" content="https://sarthakeai.com/"/>');
      return new Response(normalized, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }
    return response;
  },
};

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.url.length > MAX_URL_LENGTH) {
      return withSecurityHeaders(new Response("URI Too Long", { status: 414, headers: { "Cache-Control": "no-store" } }), request);
    }
    if (!ALLOWED_SITE_METHODS.has(request.method)) {
      return withSecurityHeaders(methodNotAllowed("GET, HEAD, POST, OPTIONS"), request);
    }
    const limited = await limitPublicApi(request, env.PUBLIC_API_RATE_LIMITER);
    const production = isProductionHost(new URL(request.url).hostname);
    const enforceScripts = production || env.SECURITY_CSP_PREVIEW === "1";
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete("x-site-script-nonce");
    let policy: string | undefined;
    if (enforceScripts) {
      const nonce = crypto.randomUUID().replaceAll("-", "");
      policy = documentPolicy(nonce, production);
      requestHeaders.set("x-site-script-nonce", nonce);
      // vinext reads this request header to nonce its own bootstrap/RSC scripts.
      requestHeaders.set("Content-Security-Policy", policy);
    }
    const routedRequest = new Request(request, { headers: requestHeaders });
    return withSecurityHeaders(limited ?? await site.fetch(routedRequest, env, ctx), request, policy);
  },
};

export default worker;
