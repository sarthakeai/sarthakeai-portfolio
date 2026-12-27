"use client";

import { useEffect, useRef, type ReactNode } from "react";

const AUTOPLAY_DURATION_SECONDS = 34;
const VELOCITY_BLEND_SECONDS = 0.55;
const MAX_RELEASE_VELOCITY = 1400;
const DRAG_CLICK_THRESHOLD = 5;

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function wrapPosition(position: number, loopWidth: number) {
  if (loopWidth <= 0) return position;
  return ((position % loopWidth) + loopWidth) % loopWidth - loopWidth;
}

export function ClientLogoMarquee({ children, single = false }: { children: ReactNode; single?: boolean }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    const firstSet = track?.querySelector<HTMLElement>(".client-logo-set");
    if (!strip || !track || !firstSet || single) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedMotionQuery.matches;
    let loopWidth = 0;
    let position = 0;
    let velocity = 0;
    let autoplayVelocity = 0;
    let animationFrame = 0;
    let autoplayAnimation: Animation | null = null;
    let previousFrameTime = performance.now();
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let lastMovementTime = 0;
    let pendingDragDelta = 0;
    let dragDistance = 0;
    let suppressClick = false;
    let clickResetTimer = 0;
    let inViewport = false;
    let isStatic = false;

    const requestTick = () => {
      if (isStatic || animationFrame || autoplayAnimation || document.hidden || !inViewport) return;
      if (reducedMotion && pendingDragDelta === 0) return;
      if (activePointerId === null && !reducedMotion && velocity === autoplayVelocity && startAutoplay()) return;
      previousFrameTime = performance.now();
      animationFrame = window.requestAnimationFrame(tick);
    };

    const stopAutoplay = () => {
      if (!autoplayAnimation) return;
      const elapsed = Number(autoplayAnimation.currentTime ?? 0);
      position = wrapPosition(-elapsed / (AUTOPLAY_DURATION_SECONDS * 1000) * loopWidth, loopWidth);
      autoplayAnimation.cancel();
      autoplayAnimation = null;
      render();
    };

    const suspend = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      stopAutoplay();
    };

    const render = () => {
      track.style.transform = `translate3d(${position}px, 0, 0)`;
    };

    // Only one transform owner at a time: compositor autoplay OR drag/momentum RAF.
    const startAutoplay = () => {
      if (loopWidth <= 0 || typeof track.animate !== "function") return false;
      autoplayAnimation = track.animate([
        { transform: "translate3d(0px, 0, 0)" },
        { transform: `translate3d(${-loopWidth}px, 0, 0)` },
      ], { duration: AUTOPLAY_DURATION_SECONDS * 1000, iterations: Infinity, easing: "linear" });
      autoplayAnimation.currentTime = -wrapPosition(position, loopWidth) / loopWidth * AUTOPLAY_DURATION_SECONDS * 1000;
      velocity = autoplayVelocity;
      return true;
    };

    const commitPendingDrag = () => {
      if (pendingDragDelta === 0 || loopWidth <= 0) return;
      position = wrapPosition(position + pendingDragDelta, loopWidth);
      pendingDragDelta = 0;
      render();
    };

    const measure = () => {
      // The resting row omits the trailing gap. Include it when measuring
      // the same loop in both modes so a resize cannot flip back and forth.
      const trailingGap = isStatic ? Number.parseFloat(window.getComputedStyle(firstSet).columnGap) || 0 : 0;
      const nextLoopWidth = firstSet.getBoundingClientRect().width + trailingGap;
      if (nextLoopWidth <= 0) return;
      const nextStatic = nextLoopWidth + 0.5 < strip.clientWidth;
      const changedMode = isStatic !== nextStatic;
      if (!changedMode && Math.abs(nextLoopWidth - loopWidth) < 0.5) return;

      const wasAutoplaying = autoplayAnimation !== null;
      stopAutoplay();
      const previousLoopWidth = loopWidth;
      loopWidth = nextLoopWidth;
      autoplayVelocity = -loopWidth / AUTOPLAY_DURATION_SECONDS;

      if (changedMode) {
        isStatic = nextStatic;
        strip.toggleAttribute("data-static", isStatic);
        if (isStatic) {
          suspend();
          const pointerId = activePointerId;
          activePointerId = null;
          if (pointerId !== null && strip.hasPointerCapture(pointerId)) strip.releasePointerCapture(pointerId);
          strip.classList.remove("is-dragging");
          track.style.removeProperty("transform");
          pendingDragDelta = position = velocity = 0;
          return;
        }
      }
      if (isStatic) return;

      if (previousLoopWidth > 0 && !changedMode) {
        position = wrapPosition((position / previousLoopWidth) * loopWidth, loopWidth);
      } else {
        position = 0;
        velocity = reducedMotion ? 0 : autoplayVelocity;
      }
      render();
      if (wasAutoplaying || changedMode) {
        velocity = reducedMotion ? 0 : autoplayVelocity;
        requestTick();
      }
    };

    const tick = (time: number) => {
      animationFrame = 0;
      const elapsedSeconds = Math.min(Math.max((time - previousFrameTime) / 1000, 0), 0.05);
      previousFrameTime = time;

      if (activePointerId !== null) {
        commitPendingDrag();
        if (time - lastMovementTime > 80) velocity *= Math.exp(-elapsedSeconds / 0.08);
      } else if (!reducedMotion && loopWidth > 0) {
        const decay = Math.exp(-elapsedSeconds / VELOCITY_BLEND_SECONDS);
        const excessVelocity = velocity - autoplayVelocity;
        const distance = autoplayVelocity * elapsedSeconds + excessVelocity * VELOCITY_BLEND_SECONDS * (1 - decay);
        velocity = autoplayVelocity + excessVelocity * decay;
        position = wrapPosition(position + distance, loopWidth);
        render();
        if (Math.abs(velocity - autoplayVelocity) < 0.5 && startAutoplay()) return;
      }

      if (!isStatic && !reducedMotion && inViewport && !document.hidden) animationFrame = window.requestAnimationFrame(tick);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (isStatic || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      stopAutoplay();
      activePointerId = event.pointerId;
      lastPointerX = event.clientX;
      lastPointerTime = event.timeStamp;
      lastMovementTime = performance.now();
      pendingDragDelta = 0;
      dragDistance = 0;
      velocity = 0;
      strip.classList.add("is-dragging");
      strip.setPointerCapture(event.pointerId);
      requestTick();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return;
      const coalesced = event.getCoalescedEvents?.();
      const samples = coalesced?.length ? coalesced : [event];

      for (const sample of samples) {
        const deltaX = sample.clientX - lastPointerX;
        const elapsed = sample.timeStamp - lastPointerTime;
        lastPointerX = sample.clientX;
        lastPointerTime = sample.timeStamp;
        if (deltaX === 0) continue;

        pendingDragDelta += deltaX;
        dragDistance += Math.abs(deltaX);
        lastMovementTime = performance.now();

        if (elapsed > 0 && elapsed < 100) {
          const instantaneousVelocity = clamp((deltaX / elapsed) * 1000, -MAX_RELEASE_VELOCITY, MAX_RELEASE_VELOCITY);
          velocity = velocity * 0.58 + instantaneousVelocity * 0.42;
        }
      }
      requestTick();
    };

    const finishDrag = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return;
      commitPendingDrag();
      if (event.timeStamp - lastPointerTime > 80) velocity = 0;
      velocity = clamp(velocity, -MAX_RELEASE_VELOCITY, MAX_RELEASE_VELOCITY);
      suppressClick = dragDistance >= DRAG_CLICK_THRESHOLD;
      window.clearTimeout(clickResetTimer);
      if (suppressClick) {
        clickResetTimer = window.setTimeout(() => {
          suppressClick = false;
        }, 0);
      }
      activePointerId = null;
      strip.classList.remove("is-dragging");
      if (strip.hasPointerCapture(event.pointerId)) strip.releasePointerCapture(event.pointerId);
      requestTick();
    };

    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
      window.clearTimeout(clickResetTimer);
    };

    const onLostPointerCapture = (event: PointerEvent) => {
      if (event.pointerId === activePointerId) finishDrag(event);
    };

    const onNativeDragStart = (event: DragEvent) => event.preventDefault();
    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      velocity = reducedMotion ? 0 : autoplayVelocity;
      previousFrameTime = performance.now();
      suspend();
      requestTick();
    };
    const onVisibilityChange = () => {
      suspend();
      requestTick();
    };

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      if (inViewport) requestTick();
      else suspend();
    });
    intersectionObserver.observe(strip);

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(firstSet);
    resizeObserver.observe(strip);
    measure();

    strip.addEventListener("pointerdown", onPointerDown);
    strip.addEventListener("pointermove", onPointerMove);
    strip.addEventListener("pointerup", finishDrag);
    strip.addEventListener("pointercancel", finishDrag);
    strip.addEventListener("lostpointercapture", onLostPointerCapture);
    strip.addEventListener("click", onClickCapture, true);
    strip.addEventListener("dragstart", onNativeDragStart);
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      suspend();
      if (isStatic) strip.removeAttribute("data-static");
      window.clearTimeout(clickResetTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      strip.removeEventListener("pointerdown", onPointerDown);
      strip.removeEventListener("pointermove", onPointerMove);
      strip.removeEventListener("pointerup", finishDrag);
      strip.removeEventListener("pointercancel", finishDrag);
      strip.removeEventListener("lostpointercapture", onLostPointerCapture);
      strip.removeEventListener("click", onClickCapture, true);
      strip.removeEventListener("dragstart", onNativeDragStart);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [single]);

  return (
    <div ref={stripRef} className="client-strip" data-static={single ? "" : undefined} aria-label="Selected brands and creators Sarthak has worked with">
      <div ref={trackRef} className="client-marquee-track">
        {children}
      </div>
    </div>
  );
}
