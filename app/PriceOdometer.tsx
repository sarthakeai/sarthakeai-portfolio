"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from "react";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

export type SwitchOption<T extends string> = { value: T; label: string; badge?: string };

export function CheckMark({ className = "pricing-list__icon" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.2 8.4 6.4 11.5 12.8 4.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PricingSwitch<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  role = "radiogroup",
  className = "",
  size = "md",
}: {
  options: readonly SwitchOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  role?: "tablist" | "radiogroup";
  className?: string;
  size?: "sm" | "md";
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeRef = useRef(0);
  const readyRef = useRef(false);
  const activeIndex = Math.max(0, options.findIndex((o) => o.value === value));

  const syncThumb = useCallback((anim: boolean) => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    const btn = btnRefs.current[activeRef.current];
    if (!track || !thumb || !btn || btn.offsetWidth <= 0) return;
    if (readyRef.current && anim) track.dataset.anim = "true";
    else delete track.dataset.anim;
    thumb.style.transform = `translate3d(${btn.offsetLeft}px,0,0)`;
    thumb.style.width = `${btn.offsetWidth}px`;
    if (!readyRef.current) {
      readyRef.current = true;
      track.dataset.ready = "true";
    }
  }, []);

  useLayoutEffect(() => {
    activeRef.current = activeIndex;
    syncThumb(true);
  }, [activeIndex, syncThumb]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onResize = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => syncThumb(false));
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    if (ro) {
      ro.observe(track);
      btnRefs.current.forEach((b) => { if (b) ro.observe(b); });
    }
    void document.fonts?.ready.then(onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [syncThumb, options.length]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (idx + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
    onChange(options[next].value);
    btnRefs.current[next]?.focus();
  };

  return (
    <div
      ref={trackRef}
      className={`pricing-seg pricing-seg--${size} ${className}`.trim()}
      role={role}
      aria-label={ariaLabel}
    >
      <span ref={thumbRef} className="pricing-seg__thumb" aria-hidden="true" />
      {options.map((opt, idx) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => { btnRefs.current[idx] = el; }}
            type="button"
            role={role === "tablist" ? "tab" : "radio"}
            aria-selected={role === "tablist" ? selected : undefined}
            aria-checked={role === "radiogroup" ? selected : undefined}
            tabIndex={selected ? 0 : -1}
            className={`pricing-seg__btn${selected ? " is-active" : ""}`}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => onKey(e, idx)}
          >
            <span>{opt.label}</span>
            {opt.badge ? <span className="pricing-seg__badge">{opt.badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function PriceOdometer({ value, className = "" }: { value: string; className?: string }) {
  if (!/\d/.test(value)) {
    return (
      <span className={`pricing-odo ${className}`.trim()}>
        <span className="pricing-odo__word">{value}</span>
      </span>
    );
  }

  const chars = Array.from(value);
  const totalDigits = chars.filter((c) => c >= "0" && c <= "9").length;
  let seenDigits = 0;

  return (
    <span className={`pricing-odo ${className}`.trim()}>
      <span className="pricing-odo__copy">{value}</span>
      <span className="pricing-odo__visual" aria-hidden="true">
        {chars.map((char, index) => {
          if (char >= "0" && char <= "9") {
            const fromRight = totalDigits - 1 - seenDigits++;
            const style: CSSProperties = {
              transform: `translate3d(0, -${Number(char) * 1.24}em, 0)`,
              transitionDelay: `${Math.min(fromRight, 4) * 45}ms`,
            };
            return (
              <span className="pricing-odo__slot" key={`d-${chars.length - index}`}>
                <span className="pricing-odo__col" style={style}>
                  {DIGITS.map((d) => <span key={d}>{d}</span>)}
                </span>
              </span>
            );
          }
          return <span className="pricing-odo__char" key={`c-${index}-${char}`}>{char}</span>;
        })}
      </span>
    </span>
  );
}
