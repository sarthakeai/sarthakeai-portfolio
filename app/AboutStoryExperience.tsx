/* eslint-disable @next/next/no-img-element -- Reuses the site's approved, hand-optimized responsive About image assets. */

"use client";

import { ActionArrow } from "./ActionArrow";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ModalCloseButton } from "./ModalCloseButton";
import { aboutStoryBio, aboutStoryParagraphs } from "./about-content";
import { stopAllMedia } from "./media-playback";

const storyChapters = [
  { year: "2016 · The Beginning", paragraphs: aboutStoryParagraphs.slice(0, 1), signoff: undefined },
  { year: "2020 · Turning Point", paragraphs: aboutStoryParagraphs.slice(1, 3), signoff: undefined },
  { year: "First Client · Upwork", paragraphs: aboutStoryParagraphs.slice(3, 6), signoff: undefined },
  { year: "The Craft", paragraphs: aboutStoryParagraphs.slice(6, 9), signoff: undefined },
  { year: "Today", paragraphs: aboutStoryParagraphs.slice(9, 11), signoff: aboutStoryParagraphs[11] },
].filter((chapter) => chapter.paragraphs.length > 0 || Boolean(chapter.signoff));

export function AboutStoryExperience() {
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [mobilePhase, setMobilePhase] = useState<"closed" | "open" | "closing">("closed");
  const [mobileViewport, setMobileViewport] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mobileStoryRef = useRef<HTMLElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);

  const desktopOpen = phase !== "closed";
  const mobileOpen = mobilePhase !== "closed";
  const closeDesktopStory = useCallback(() => {
    const overlay = dialogRef.current?.parentElement;
    // No opacity transition can finish if dismissed before its first visible frame.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || !overlay || window.getComputedStyle(overlay).opacity === "0") {
      setPhase("closed");
      return;
    }
    setPhase((current) => current === "closed" ? current : "closing");
  }, []);

  const finishMobileClose = useCallback(() => {
    setMobilePhase("closed");
  }, []);

  const closeMobileStory = useCallback(() => {
    const overlay = mobileStoryRef.current?.parentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || !overlay || window.getComputedStyle(overlay).opacity === "0") {
      finishMobileClose();
      return;
    }
    setMobilePhase((current) => current === "closed" ? current : "closing");
  }, [finishMobileClose]);

  const openStory = () => {
    stopAllMedia();
    if (window.matchMedia("(max-width: 47.9375rem)").matches) {
      setMobilePhase("open");
      return;
    }
    setPhase("open");
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setPortalReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 47.9375rem)");
    const syncViewport = (matches: boolean) => {
      setMobileViewport(matches);
      if (!matches) setMobilePhase("closed");
      if (matches) setPhase("closed");
    };
    syncViewport(query.matches);
    const onChange = (event: MediaQueryListEvent) => syncViewport(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    if (!mobileOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const initialViewportWidth = window.innerWidth;
    const bodyWidth = body.getBoundingClientRect().width;
    const scrollbarWidth = Math.max(0, initialViewportWidth - root.getBoundingClientRect().width);
    const updateLockedWidth = () => {
      if (scrollbarWidth <= 0) return;
      body.style.width = `${Math.max(0, bodyWidth + window.innerWidth - initialViewportWidth)}px`;
    };
    const previousScrollbarGap = root.style.getPropertyValue("--document-scrollbar-gap");
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyWidth = body.style.width;
    const previousBodyTouchAction = body.style.touchAction;
    const returnFocus = triggerRef.current;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    if (scrollbarWidth > 0) {
      root.style.setProperty("--document-scrollbar-gap", `${scrollbarWidth}px`);
      updateLockedWidth();
      window.addEventListener("resize", updateLockedWidth);
    }

    const layoutFrame = window.requestAnimationFrame(() => {
      mobileStoryRef.current?.scrollTo({ top: 0, behavior: "auto" });
      mobileCloseButtonRef.current?.focus({ preventScroll: true });
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileStory();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(
        mobileStoryRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
      const first = focusable[0] ?? mobileCloseButtonRef.current;
      const last = focusable.at(-1) ?? mobileCloseButtonRef.current;
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(layoutFrame);
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = previousRootOverflow;
      if (previousScrollbarGap) root.style.setProperty("--document-scrollbar-gap", previousScrollbarGap);
      else root.style.removeProperty("--document-scrollbar-gap");
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
      if (scrollbarWidth > 0) {
        window.removeEventListener("resize", updateLockedWidth);
        body.style.width = previousBodyWidth;
      }
      returnFocus?.focus({ preventScroll: true });
    };
  }, [closeMobileStory, mobileOpen]);

  useLayoutEffect(() => {
    if (!desktopOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const initialViewportWidth = window.innerWidth;
    const bodyWidth = body.getBoundingClientRect().width;
    const scrollbarWidth = Math.max(0, initialViewportWidth - root.getBoundingClientRect().width);
    const updateLockedWidth = () => {
      if (scrollbarWidth <= 0) return;
      body.style.width = `${Math.max(0, bodyWidth + window.innerWidth - initialViewportWidth)}px`;
    };
    const previousScrollbarGap = root.style.getPropertyValue("--document-scrollbar-gap");
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyWidth = body.style.width;
    const previousBodyTouchAction = body.style.touchAction;
    const returnFocus = triggerRef.current;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    if (scrollbarWidth > 0) {
      root.style.setProperty("--document-scrollbar-gap", `${scrollbarWidth}px`);
      updateLockedWidth();
      window.addEventListener("resize", updateLockedWidth);
    }

    const focusFrame = window.requestAnimationFrame(() => {
      dialogRef.current?.scrollTo({ top: 0, behavior: "auto" });
      dialogRef.current?.querySelector<HTMLElement>(".about-story-body")?.scrollTo({ top: 0, behavior: "auto" });
      closeButtonRef.current?.focus({ preventScroll: true });
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDesktopStory();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = previousRootOverflow;
      if (previousScrollbarGap) root.style.setProperty("--document-scrollbar-gap", previousScrollbarGap);
      else root.style.removeProperty("--document-scrollbar-gap");
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
      if (scrollbarWidth > 0) {
        window.removeEventListener("resize", updateLockedWidth);
        body.style.width = previousBodyWidth;
      }
      returnFocus?.focus({ preventScroll: true });
    };
  }, [closeDesktopStory, desktopOpen]);

  const storyDialog = (
    <div
      className="about-story-overlay editorial-overlay"
      data-state={phase}
      role="presentation"
      aria-hidden={phase !== "open"}
      inert={phase !== "open" ? true : undefined}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && event.propertyName === "opacity" && phase === "closing") setPhase("closed");
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) closeDesktopStory();
      }}
    >
      <div
        ref={dialogRef}
        className="about-story-dialog editorial-panel"
        data-lenis-prevent
        id="about-story-dialog"
        role="dialog"
        aria-modal={phase === "open" ? "true" : undefined}
        aria-labelledby="about-story-title"
        aria-describedby="about-story-description"
      >
        <figure className="about-story-portrait">
          {desktopOpen && <img
            src="/sarthak-about-960.webp"
            srcSet="/sarthak-about-960.webp 960w, /sarthak-about-1600.webp 1600w"
            sizes="(max-width: 64rem) 15rem, 32rem"
            alt="Sarthak beside his motorcycle in the mountains"
            width="1600"
            height="2132"
            loading="eager"
            decoding="async"
          />}
        </figure>
        <header className="about-story-head">
          <h2 id="about-story-title">My story</h2>
          <ModalCloseButton ref={closeButtonRef} onClick={closeDesktopStory} aria-label="Close my story" />
        </header>
        <div className="about-story-body" id="about-story-description" data-lenis-prevent>
          <div className="about-story-columns">
            <p className="about-story-intro"><strong>{aboutStoryBio.name}</strong>{aboutStoryBio.details}</p>
            <div className="about-story-divider" aria-hidden="true" />
            <div className="about-story-timeline">
              {storyChapters.map((chapter) => (
                <section key={chapter.year} className="about-story-node">
                  <h3 className="about-story-year">{chapter.year}</h3>
                  {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {chapter.signoff ? (
                    <div className="about-story-signoff">
                      <p>{chapter.signoff}</p>
                    </div>
                  ) : null}
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const mobileStory = (
    <div
      className="about-story-mobile-overlay editorial-overlay"
      data-state={mobilePhase}
      role="presentation"
      aria-hidden={mobilePhase !== "open"}
      inert={mobilePhase !== "open" ? true : undefined}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && event.propertyName === "opacity" && mobilePhase === "closing") finishMobileClose();
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) closeMobileStory();
      }}
    >
      <section ref={mobileStoryRef} className="about-story-mobile editorial-panel" id="about-story-mobile" data-lenis-prevent role="dialog" aria-modal={mobilePhase === "open" ? "true" : undefined} aria-labelledby="about-story-mobile-title">
        <header className="about-story-mobile-head">
          <h2 id="about-story-mobile-title">My story</h2>
          <ModalCloseButton ref={mobileCloseButtonRef} onClick={closeMobileStory} aria-label="Close my story" />
        </header>
        <div className="about-story-mobile-body">
          <figure className="about-story-mobile-portrait">
            {mobileOpen && <img
              src="/sarthak-about-960.webp"
              srcSet="/sarthak-about-960.webp 960w, /sarthak-about-1600.webp 1600w"
              sizes="(max-width: 27.75rem) calc(100vw - 3.5rem), 88vw"
              alt="Sarthak beside his motorcycle in the mountains"
              width="1600"
              height="2132"
              loading="eager"
              decoding="async"
            />}
          </figure>
          <article className="about-story-mobile-copy">
            <p className="about-story-mobile-intro"><strong>{aboutStoryBio.name}</strong>{aboutStoryBio.details}</p>
            <div className="about-story-divider" aria-hidden="true" />
            <div className="about-story-timeline">
              {storyChapters.map((chapter) => (
                <section key={chapter.year} className="about-story-node">
                  <h3 className="about-story-year">{chapter.year}</h3>
                  {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {chapter.signoff ? (
                    <div className="about-story-signoff">
                      <p>{chapter.signoff}</p>
                    </div>
                  ) : null}
                </section>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        className="about-story-trigger"
        type="button"
        aria-expanded={desktopOpen || mobileOpen}
        aria-controls={mobileViewport ? "about-story-mobile" : "about-story-dialog"}
        onClick={openStory}
      >
        Read my story <span aria-hidden="true"><ActionArrow /></span>
      </button>
      {portalReady ? createPortal(mobileStory, document.body) : null}
      {portalReady ? createPortal(storyDialog, document.body) : null}
    </>
  );
}
