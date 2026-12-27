"use client";

import { useEffect } from "react";

/** Keep wheel/touch scrolling browser-owned; enhance only the explicit top link. */
export function SmoothScroll() {
  useEffect(() => {
    let finishReturn: (() => void) | undefined;
    const handleBackToTop = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.footer-top-link[href="#top"]')) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      finishReturn?.();
      // One browser-owned transition; no competing RAF loop or hash navigation.
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion && window.scrollY > 0) {
        const cancelReturn = () => {
          finishReturn?.();
          window.scrollTo({ top: window.scrollY, behavior: "instant" });
        };
        const onScroll = () => {
          // Also release listeners on browsers that do not emit scrollend.
          if (window.scrollY <= 1) cleanup();
        };
        const onKeyDown = (keyEvent: KeyboardEvent) => {
          if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(keyEvent.key)) cancelReturn();
        };
        const cleanup = () => {
          window.removeEventListener("wheel", cancelReturn);
          window.removeEventListener("touchstart", cancelReturn);
          window.removeEventListener("scrollend", cleanup);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("keydown", onKeyDown);
          finishReturn = undefined;
        };
        finishReturn = cleanup;
        window.addEventListener("wheel", cancelReturn, { passive: true });
        window.addEventListener("touchstart", cancelReturn, { passive: true });
        window.addEventListener("scrollend", cleanup, { once: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("keydown", onKeyDown);
      }
      window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
      // Keep a clean URL and preserve the route, query and router history state.
      // Replacing a section hash must not add a Back entry for the old position.
      if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    };
    // Claim this one local action before router/root click handlers can navigate
    // to the hash and start a second scroll. Other links remain untouched.
    document.addEventListener("click", handleBackToTop, { capture: true });

    return () => {
      finishReturn?.();
      document.removeEventListener("click", handleBackToTop, { capture: true });
    };
  }, []);

  return null;
}
