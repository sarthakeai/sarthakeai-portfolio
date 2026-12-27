"use client";

import { useEffect, useLayoutEffect } from "react";

export function MotionController() {
  useLayoutEffect(() => {
    const selector = ".work-index-page [data-work-reveal], .case-study-page [data-project-reveal], .case-study-page > .case-study-media > figure";
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (!elements.length) return;
    if (document.documentElement.dataset.historyRestore === "true") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window)) return;

    // CSS owns the entrance from first paint. Hydration must never hide or
    // restart an already-visible element; only arm fully offscreen reveals.
    const positions = elements.map((element) => element.getBoundingClientRect());
    const reveal = (element: Element) => {
      element.classList.remove("work-reveal-pending");
      observer.unobserve(element);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });

    elements.forEach((element, index) => {
      if (positions[index].bottom <= 0) {
        element.classList.add("work-reveal-settled");
        return;
      }
      // The current CSS entrance can offset a card by up to 30px. Include
      // that allowance so even a partly-visible card cannot be hidden again.
      if (positions[index].top < window.innerHeight + 30) return;
      element.classList.add("work-reveal-pending", "work-scroll-reveal");
      observer.observe(element);
    });

    const revealFocused = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest(selector);
      if (element && elements.includes(element as HTMLElement)) {
        element.classList.add("work-reveal-settled");
        reveal(element);
      }
    };
    const finishReveals = () => {
      if (!motion.matches) return;
      elements.forEach((element) => {
        element.classList.add("work-reveal-settled");
        element.classList.remove("work-reveal-pending");
      });
      observer.disconnect();
    };
    const finishScrollReveal = (event: AnimationEvent) => {
      if (event.animationName !== "work-index-enter" || !(event.target instanceof Element)) return;
      if (elements.includes(event.target as HTMLElement) && event.target.classList.contains("work-scroll-reveal")) {
        event.target.classList.add("work-reveal-settled");
      }
    };
    document.addEventListener("focusin", revealFocused);
    document.addEventListener("animationend", finishScrollReveal);
    motion.addEventListener("change", finishReveals);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", revealFocused);
      document.removeEventListener("animationend", finishScrollReveal);
      motion.removeEventListener("change", finishReveals);
      elements.forEach((element) => element.classList.remove("work-reveal-pending", "work-reveal-settled", "work-scroll-reveal"));
    };
  }, []);

  useEffect(() => {
    // Section borders stay still. Observe each content block independently so
    // a tall section doesn't reveal everything before the reader reaches it.
    const elements = Array.from(new Set(Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
      .flatMap(element => element.tagName === "SECTION"
        ? Array.from(element.children).filter((child): child is HTMLElement => child instanceof HTMLElement)
        : [element])));
    if (!elements.length) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window) || document.documentElement.dataset.historyRestore === "true") {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    // Never hide something that has already painted, including its entrance offset.
    const initialRevealThreshold = window.innerHeight + 14;
    const initiallyVisible: HTMLElement[] = [];
    const pending: HTMLElement[] = [];

    // Read all geometry before writing classes; no layout reads while scrolling.
    const positions = elements.map(element => element.getBoundingClientRect());
    elements.forEach((element, index) => {
      const group = positions[index].top <= initialRevealThreshold
        ? initiallyVisible
        : pending;
      group.push(element);
    });

    initiallyVisible.forEach((element) => element.classList.add("is-visible"));
    pending.forEach((element) => element.classList.add("reveal-pending"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    pending.forEach((element) => observer.observe(element));
    const settle = (element: HTMLElement) => {
      element.classList.add("is-visible", "reveal-settled");
      element.classList.remove("reveal-pending");
      observer.unobserve(element);
    };
    // Release reveal styles when motion finishes so native hover transitions
    // and video controls regain their own styles without permanent layers.
    const finishTransition = (event: TransitionEvent) => {
      if (event.propertyName !== "transform" || !(event.target instanceof HTMLElement)) return;
      if (elements.includes(event.target) && event.target.classList.contains("is-visible")) settle(event.target);
    };
    const revealFocused = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>(".reveal-pending");
      if (element && elements.includes(element)) settle(element);
    };
    const finishReveals = () => {
      if (!motion.matches) return;
      elements.forEach(settle);
      observer.disconnect();
    };
    document.addEventListener("focusin", revealFocused);
    document.addEventListener("transitionend", finishTransition);
    motion.addEventListener("change", finishReveals);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", revealFocused);
      document.removeEventListener("transitionend", finishTransition);
      motion.removeEventListener("change", finishReveals);
      elements.forEach(element => element.classList.remove("reveal-pending", "is-visible", "reveal-settled"));
    };
  }, []);

  return null;
}
