"use client";

import { useEffect, useRef, useState } from "react";

interface CopyEmailButtonProps {
  email: string;
  variant?: "pill" | "icon" | "ghost" | "compact";
}

export function CopyEmailButton({ email, variant = "pill" }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        ok = document.execCommand("copy");
        helper.remove();
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      setCopied(false);
      return;
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 2000);
  };

  const variantClass =
    variant === "ghost"
      ? " contact-copy-btn-ghost"
      : variant === "icon"
        ? " contact-copy-btn-icon"
        : variant === "compact"
          ? " contact-copy-btn-compact"
          : "";

  return (
    <button
      type="button"
      className={`contact-copy-btn${variantClass}${copied ? " is-copied" : ""}`}
      onClick={handleCopy}
      aria-label={copied ? `Copied ${email}` : `Copy email address ${email}`}
      title={copied ? "Copied" : "Copy email"}
    >
      {variant === "ghost" || variant === "compact" ? (
        <>
          <span className="contact-copy-icons" aria-hidden="true">
            <svg className="contact-copy-ic-copy" width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="12" height="12" rx="2.5" />
              <path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5" />
            </svg>
            <svg className="contact-copy-ic-check" width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5.5 12.8 9.8 17l8.7-9.5" />
            </svg>
          </span>
          <span className="contact-copy-words" aria-live="polite">
            <span className="contact-copy-word-idle" aria-hidden={copied || undefined}>Copy</span>
            <span className="contact-copy-word-done" aria-hidden={!copied || undefined}>Copied</span>
          </span>
        </>
      ) : variant === "icon" ? (
        <>
          {copied ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
          <span className="sr-only" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </>
      ) : (
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      )}
    </button>
  );
}
