"use client";

import { ActionArrow } from "./ActionArrow";
import { useEffect, useRef, type PointerEvent } from "react";
import { BookingTrigger } from "./BookingExperience";

export function ConnectButton({ className = "" }: { className?: string }) {
  const motion = useRef({ enabled: false, frame: 0, button: null as HTMLButtonElement | null, bounds: null as DOMRect | null, x: 0, y: 0 });

  useEffect(() => {
    const state = motion.current;
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const staticLayout = window.matchMedia("(max-width: 73.75rem), (any-pointer: coarse)");
    const update = () => {
      state.enabled = preference.matches && !staticLayout.matches;
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.bounds = null;
      state.button?.style.removeProperty("--connect-x");
      state.button?.style.removeProperty("--connect-y");
    };
    update();
    preference.addEventListener("change", update);
    staticLayout.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      staticLayout.removeEventListener("change", update);
      cancelAnimationFrame(state.frame);
    };
  }, []);

  const reset = () => {
    const state = motion.current;
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.bounds = null;
    state.button?.style.removeProperty("--connect-x");
    state.button?.style.removeProperty("--connect-y");
  };

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const state = motion.current;
    if (!state.enabled || event.pointerType !== "mouse" || event.currentTarget.dataset?.connectHover) return;
    state.button = event.currentTarget;
    state.bounds ??= event.currentTarget.getBoundingClientRect();
    state.x = event.clientX - state.bounds.left;
    state.y = event.clientY - state.bounds.top;
    if (state.frame) return;
    state.frame = requestAnimationFrame(() => {
      state.frame = 0;
      const { button, bounds, x, y } = state;
      if (!button || !bounds) return;
      button.style.setProperty("--connect-x", `${Math.max(-3, Math.min(3, (x / bounds.width - .5) * 6))}px`);
      button.style.setProperty("--connect-y", `${Math.max(-2, Math.min(2, (y / bounds.height - .5) * 4))}px`);
      button.style.setProperty("--connect-light-x", `${x}px`);
      button.style.setProperty("--connect-light-y", `${y}px`);
    });
  };

  return (
    <BookingTrigger className={`button connect-button ${className}`} onPointerEnter={move} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset} onBlur={reset} onClick={reset}>
      <span className="connect-surface">
        <span className="connect-label">Connect</span>
        <span className="connect-arrow" aria-hidden="true">
          <ActionArrow />
        </span>
      </span>
    </BookingTrigger>
  );
}
