"use client";

import { useEffect, useRef, useState } from "react";

function applyDocumentTheme(next: "dark" | "light") {
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  // The startup script sets an inline canvas color before CSS loads.
  // Follow the live theme token afterwards, including the scrollbar gutter.
  document.documentElement.style.backgroundColor = "var(--bg)";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#161614" : "#ffffff");
}

function suppressThemeTransitions(updateTheme: () => void) {
  const style = document.createElement("style");
  // Keep the Sun/Moon switch pill gliding smoothly while preventing page-wide multi-speed theme flashes.
  style.textContent = "*:not(.theme-toggle):not(.theme-toggle *),*:not(.theme-toggle):not(.theme-toggle *)::before,*:not(.theme-toggle):not(.theme-toggle *)::after{transition:none !important}";
  document.head.appendChild(style);
  updateTheme();
  void document.body.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => style.remove());
  });
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const manualRef = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const frame = requestAnimationFrame(() => {
      const isDark = document.documentElement.dataset.theme === "dark";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#161614" : "#ffffff");
      setDark(isDark);
    });

    const onSystemChange = (event: MediaQueryListEvent) => {
      let stored: string | null = null;
      try { stored = localStorage.getItem("theme"); } catch { /* Ignore storage blocks. */ }
      if (manualRef.current || stored === "dark" || stored === "light") return;
      const next = event.matches ? "dark" : "light";
      suppressThemeTransitions(() => {
        applyDocumentTheme(next);
        setDark(next === "dark");
      });
    };

    media.addEventListener("change", onSystemChange);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", onSystemChange);
    };
  }, []);

  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const matchesSystem = next === (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    manualRef.current = !matchesSystem;
    suppressThemeTransitions(() => {
      applyDocumentTheme(next);
      // Theme switching still works when browser privacy settings block storage.
      try {
        if (matchesSystem) localStorage.removeItem("theme");
        else localStorage.setItem("theme", next);
      } catch { /* Keep the in-memory theme. */ }
      setDark(next === "dark");
    });
  };

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-checked={dark}
      title={dark ? "Use light theme" : "Use dark theme"}
    >
      <span className="theme-track" aria-hidden="true">
        <i>
          <span className="theme-icon theme-icon-sun"><SunIcon /></span>
          <span className="theme-icon theme-icon-moon"><MoonIcon /></span>
        </i>
      </span>
    </button>
  );
}
