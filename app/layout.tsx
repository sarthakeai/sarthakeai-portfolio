import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { SmoothScroll } from "./SmoothScroll";

const themeScript = `(() => {
  let stored = null;
  try {
    const value = localStorage.getItem('theme');
    if (value === 'dark' || value === 'light') stored = value;
  } catch (_) {}
  const theme = stored || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const color = theme === 'dark' ? '#161614' : '#ffffff';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.documentElement.style.backgroundColor = color;
  // This tag is client-owned: mutating a React-owned metadata resource before
  // hydration would make React insert a second, stale light-color tag.
  const chrome = document.querySelector('meta[name="theme-color"]') || document.createElement('meta');
  chrome.setAttribute('name', 'theme-color');
  chrome.setAttribute('content', color);
  if (!chrome.isConnected) document.head.appendChild(chrome);
})();`;
const startupScrollScript = `(() => {
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
    const hashTargets = {
      '#work': '#work',
      '#about': '#about',
      '#youtube': '#youtube',
      '#contact': '#contact',
    };
    const navigation = performance.getEntriesByType?.('navigation')?.[0];
    // Leave history traversal to the browser; entrance/reset logic must not
    // overwrite the saved position when returning to a project listing.
    if (navigation?.type === 'back_forward') {
      document.documentElement.dataset.historyRestore = 'true';
      return;
    }
    const isReload = navigation?.type === 'reload';
    if (isReload && 'scrollRestoration' in history) {
      // Reload deliberately starts at the top. Native restoration otherwise
      // races the startup reset and briefly hides/shows the mobile navbar.
      history.scrollRestoration = 'manual';
      window.addEventListener('pageshow', () => {
        requestAnimationFrame(() => { history.scrollRestoration = 'auto'; });
      }, { once: true });
    }
    if (isReload && location.hash) history.replaceState(null, '', location.pathname + location.search);
    const hashTarget = isReload ? undefined : hashTargets[location.hash];
    if (hashTarget) {
      const initialHash = location.hash;
      let frame = 0;
      let observer;
      let stopped = false;
      const stopTracking = () => {
        stopped = true;
        observer?.disconnect();
        cancelAnimationFrame(frame);
      };
      const alignToHash = () => {
        if (stopped) return;
        if (location.hash !== initialHash) return stopTracking();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            if (!stopped) document.querySelector(hashTarget)?.scrollIntoView({ behavior: 'auto', block: 'start' });
          });
        });
      };
      const startTracking = () => {
        if (stopped) return;
        observer = new ResizeObserver(alignToHash);
        observer.observe(document.body);
        alignToHash();
        document.fonts?.ready.then(alignToHash);
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startTracking, { once: true });
      else startTracking();
      window.addEventListener('load', alignToHash, { once: true });
      window.addEventListener('hashchange', stopTracking, { once: true });
      window.addEventListener('wheel', stopTracking, { passive: true, once: true });
      window.addEventListener('touchstart', stopTracking, { passive: true, once: true });
      window.addEventListener('pointerdown', stopTracking, { passive: true, once: true });
      window.addEventListener('keydown', stopTracking, { once: true });
      return;
    }
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    let topStopped = false;
    let topFrame = 0;
    const stopTopTracking = () => {
      topStopped = true;
      cancelAnimationFrame(topFrame);
    };
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, stopTopTracking, { passive: true, once: true });
    }
    const resetToTop = () => {
      if (topStopped || location.hash) return;
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      root.style.scrollBehavior = previous;
    };
    const settleAtTop = () => {
      if (topStopped || location.hash) return cancelAnimationFrame(topFrame);
      resetToTop();
      cancelAnimationFrame(topFrame);
      topFrame = requestAnimationFrame(() => { topFrame = requestAnimationFrame(resetToTop); });
    };
    settleAtTop();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', settleAtTop, { once: true });
    window.addEventListener('load', settleAtTop, { once: true });
    document.fonts?.ready.then(settleAtTop);
    window.addEventListener('pageshow', (event) => { if (!event.persisted) settleAtTop(); });
  } catch (_) {}
})();`;

const speculationRules = JSON.stringify({
  prefetch: [{
    where: {
      and: [
        { href_matches: "/*" },
        { not: { href_matches: "/api/*" } },
        { not: { href_matches: "/_next/*" } },
      ],
    },
    eagerness: "moderate",
  }],
});

const title = "Video Editor for YouTube, Shorts & Brands | Sarthak Sharma";
const description = "Hire Sarthak Sharma, a freelance video editor in India editing YouTube videos, Shorts, podcasts, brand intros & motion graphics for global brands & creators.";

// Existing safe-area padding needs an edge-to-edge viewport; pinch zoom stays enabled.
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL("https://sarthakeai.com"),
  title,
  description,
  authors: [{ name: "Sarthak Sharma", url: "https://sarthakeai.com/" }],
  alternates: { canonical: "https://sarthakeai.com/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: { title, description, siteName: "Sarthak EAI", type: "website", url: "https://sarthakeai.com/", images: [{ url: "/og-white.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-white.png"] },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-site-script-nonce") ?? undefined;
  return <html lang="en" data-theme="light" suppressHydrationWarning><head><meta name="color-scheme" content="light dark" /><script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} /><script type="speculationrules" nonce={nonce} dangerouslySetInnerHTML={{ __html: speculationRules }} /><link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" fetchPriority="high" /><link rel="preload" href="/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /><link rel="preload" href="/eai-logo-dark.svg" as="image" type="image/svg+xml" /><link rel="preload" href="/eai-logo-light.svg" as="image" type="image/svg+xml" /><link id="calendly-preconnect-0" rel="preconnect" href="https://calendly.com" crossOrigin="anonymous" /><link id="calendly-preconnect-1" rel="preconnect" href="https://assets.calendly.com" crossOrigin="anonymous" /><script nonce={nonce} dangerouslySetInnerHTML={{ __html: startupScrollScript }} /></head><body><SmoothScroll />{children}</body></html>;
}
