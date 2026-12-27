"use client";

import { ActionArrow } from "./ActionArrow";
import { ModalCloseButton } from "./ModalCloseButton";
import { stopAllMedia } from "./media-playback";
import { createAvailabilityRequest } from "./availability-request.mjs";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";

export const CALENDLY_URL = "https://calendly.com/sarthakeai/30min";

const CALENDLY_ORIGIN = new URL(CALENDLY_URL).origin;
const CALENDLY_PRECONNECT_ORIGINS = [CALENDLY_ORIGIN, "https://assets.calendly.com"] as const;
const CALENDAR_REUSE_MAX_AGE_MS = 5 * 60 * 1000;
const AVAILABILITY_CACHE_KEY = "booking-availability-v1";

function getCalendlyEmbedUrl() {
  const url = new URL(CALENDLY_URL);
  url.searchParams.set("hide_event_type_details", "1");
  url.searchParams.set("hide_gdpr_banner", "1");
  url.searchParams.set("embed_domain", typeof window === "undefined" ? "sarthakeai.com" : window.location.host);
  url.searchParams.set("embed_type", "Inline");
  return url.toString();
}

function ensureCalendlyPreconnects() {
  CALENDLY_PRECONNECT_ORIGINS.forEach((origin, index) => {
    const id = `calendly-preconnect-${index}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "preconnect";
    link.href = origin;
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  });
}

type AvailabilityState =
  | { status: "loading"; slots: null }
  | { status: "ready"; slots: number }
  | { status: "error"; slots: null };

export type BookingAvailabilityStatus = "available" | "full" | "unknown";

function getAvailabilityStatus(availability: AvailabilityState): BookingAvailabilityStatus {
  if (availability.status !== "ready") return "unknown";
  return availability.slots > 0 ? "available" : "full";
}

function getAvailabilityLabel(availability: AvailabilityState) {
  if (availability.status === "loading") return "Checking availability";
  if (availability.status === "error") return "View availability";
  if (availability.slots === 0) return "Book this week";
  return `${availability.slots} ${availability.slots === 1 ? "slot" : "slots"} left today`;
}

function getVisitorTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

type BookingPhase = "closed" | "open" | "closing";
type CalendarFlow = "calendar" | "details" | "confirmation";

type BookingContextValue = {
  availabilityLabel: string;
  availabilityStatus: BookingAvailabilityStatus;
  openBooking: (trigger?: HTMLElement | null) => void;
  prepareCalendar: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

function useBookingContext() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("Booking controls must be used within BookingProvider");
  return context;
}

export function useBookingAvailability() {
  return useBookingContext().availabilityLabel;
}

export function useBookingAvailabilityStatus() {
  return useBookingContext().availabilityStatus;
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<BookingPhase>("closed");
  const [calendarPrepared, setCalendarPrepared] = useState(false);
  const [calendarLoaded, setCalendarLoaded] = useState(false);
  const [calendarSlow, setCalendarSlow] = useState(false);
  const [calendarFlow, setCalendarFlow] = useState<CalendarFlow>("calendar");
  const [calendarHeight, setCalendarHeight] = useState<number | null>(null);
  const [calendarSession, setCalendarSession] = useState(0);
  const [availability, setAvailability] = useState<AvailabilityState>({ status: "loading", slots: null });
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const calendarFrameRef = useRef<HTMLIFrameElement>(null);
  const calendarNeedsResetRef = useRef(false);
  const calendarSessionStartedRef = useRef<number | null>(null);
  const bookingActiveRef = useRef(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [requestAvailability] = useState(() => createAvailabilityRequest());
  const bookingActive = phase !== "closed";
  const availabilityLabel = getAvailabilityLabel(availability);
  const availabilityStatus = getAvailabilityStatus(availability);
  const embedUrl = useMemo(() => getCalendlyEmbedUrl(), []);

  const prepareCalendar = useCallback(() => {
    ensureCalendlyPreconnects();
    calendarSessionStartedRef.current ??= Date.now();
    setCalendarPrepared(true);
  }, []);

  const markCalendarInteraction = useCallback(() => {
    if (bookingActiveRef.current) calendarNeedsResetRef.current = true;
  }, []);

  useEffect(() => {
    // Cross-origin clicks do not bubble out of the iframe. Window blur plus the
    // focused iframe conservatively marks a session as used (including badge links).
    const onFrameFocus = () => {
      if (document.activeElement === calendarFrameRef.current) markCalendarInteraction();
    };
    window.addEventListener("blur", onFrameFocus);
    return () => window.removeEventListener("blur", onFrameFocus);
  }, [markCalendarInteraction]);

  const refreshAvailability = useCallback(async (forceRefresh = false) => {
    try {
      const query = new URLSearchParams({ timeZone: getVisitorTimeZone() });
      if (forceRefresh) query.set("refresh", "1");
      const slots = await requestAvailability(`/api/calendly-availability?${query}`);
      if (slots === null) setAvailability((current) => current.status === "ready" ? current : { status: "error", slots: null });
      else {
        setAvailability({ status: "ready", slots });
        try {
          sessionStorage.setItem(AVAILABILITY_CACHE_KEY, JSON.stringify({ slots, timeZone: getVisitorTimeZone(), checkedAt: Date.now() }));
        } catch { /* Availability still works when browser storage is unavailable. */ }
      }
    } catch {
      setAvailability((current) => current.status === "ready" ? current : { status: "error", slots: null });
    }
  }, [requestAvailability]);

  const openBooking = useCallback((trigger?: HTMLElement | null) => {
    stopAllMedia();
    const opener = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    returnFocusRef.current = opener;
    if (opener?.dataset && opener.dataset.connectHover !== "reset" && opener.matches?.(".connect-button:hover")) {
      opener.dataset.connectHover = "held";
    }
    setCalendarSlow(false);
    const expired = calendarSessionStartedRef.current !== null
      && Date.now() - calendarSessionStartedRef.current >= CALENDAR_REUSE_MAX_AGE_MS;
    if (calendarNeedsResetRef.current || expired) {
      calendarNeedsResetRef.current = false;
      calendarSessionStartedRef.current = Date.now();
      setCalendarLoaded(false);
      setCalendarFlow("calendar");
      setCalendarHeight(null);
      setCalendarSession((current) => current + 1);
    }
    prepareCalendar();
    setPhase("open");
    void refreshAvailability();
  }, [prepareCalendar, refreshAvailability]);

  const closeBooking = useCallback(() => {
    const overlay = dialogRef.current?.parentElement;
    const skipExit = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || !overlay || window.getComputedStyle(overlay).opacity === "0";
    setPhase((current) => {
      if (current === "closed" || current === "closing") return current;
      return skipExit ? "closed" : "closing";
    });
  }, []);

  useLayoutEffect(() => {
    // Reuse the recent label across native page navigation while revalidating it.
    try {
      const cached = JSON.parse(sessionStorage.getItem(AVAILABILITY_CACHE_KEY) ?? "null");
      if (cached && Number.isInteger(cached.slots) && cached.slots >= 0
        && cached.timeZone === getVisitorTimeZone() && Number.isFinite(cached.checkedAt)
        && Date.now() - cached.checkedAt >= 0 && Date.now() - cached.checkedAt < 60_000) {
        // Restore external browser storage before paint to avoid a navigation label flash.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAvailability({ status: "ready", slots: cached.slots });
      }
    } catch { /* Start with the ordinary loading label if storage is unavailable. */ }
    const initialRequestFrame = window.requestAnimationFrame(() => void refreshAvailability());
    return () => window.cancelAnimationFrame(initialRequestFrame);
  }, [refreshAvailability]);

  useEffect(() => {
    // A tab can stay open across bookings, a network failure or local midnight.
    // Revalidate without replacing the current label with a loading state.
    const revalidate = () => {
      if (document.visibilityState === "visible" && navigator.onLine) void refreshAvailability();
    };
    const interval = window.setInterval(revalidate, 60_000);
    window.addEventListener("focus", revalidate);
    window.addEventListener("online", revalidate);
    document.addEventListener("visibilitychange", revalidate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", revalidate);
      window.removeEventListener("online", revalidate);
      document.removeEventListener("visibilitychange", revalidate);
    };
  }, [refreshAvailability]);

  useEffect(() => {
    if (phase !== "closed" || !calendarNeedsResetRef.current) return;
    // Reset only after the exit finishes, then load the next fresh session offscreen.
    const frame = window.requestAnimationFrame(() => {
      if (!calendarNeedsResetRef.current) return;
      calendarNeedsResetRef.current = false;
      calendarSessionStartedRef.current = Date.now();
      setCalendarLoaded(false);
      setCalendarSlow(false);
      setCalendarFlow("calendar");
      setCalendarHeight(null);
      setCalendarSession((current) => current + 1);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [phase]);

  useEffect(() => {
    if (phase !== "closed") return;
    const opener = returnFocusRef.current;
    if (!opener || (opener.dataset.connectHover !== "held" && opener.dataset.connectHover !== "reset")) return;
    opener.dataset.connectHover = "reset";
    let inner = 0;
    const clear = () => {
      delete opener.dataset.connectHover;
    };
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        if (opener.matches(":hover")) opener.addEventListener("pointerleave", clear, { once: true });
        else clear();
      });
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
      opener.removeEventListener("pointerleave", clear);
      if (returnFocusRef.current !== opener) clear();
    };
  }, [phase]);

  useEffect(() => {
    if (!calendarPrepared) return;
    const frame = calendarFrameRef.current;
    const calendar = frame?.parentElement;
    if (!frame || !calendar) return;
    let previousWide: boolean | undefined;
    const updateEmbedGutters = () => {
      // Calendly's >=650px layout includes transparent 66px/30px outer margins.
      // Observe the iframe width, so zoom and resizing follow its actual breakpoint.
      const wide = frame.getBoundingClientRect().width >= 650;
      if (wide === previousWide) return;
      previousWide = wide;
      calendar.setAttribute("data-embed-gutters", wide ? "true" : "false");
    };
    updateEmbedGutters();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateEmbedGutters);
    observer?.observe(frame);
    if (!observer) window.addEventListener("resize", updateEmbedGutters);
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", updateEmbedGutters);
    };
  }, [calendarPrepared, calendarSession]);

  useLayoutEffect(() => {
    bookingActiveRef.current = bookingActive;
    if (!bookingActive) return;

    const root = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const initialViewportWidth = window.innerWidth;
    const bodyWidth = body.getBoundingClientRect().width;
    const scrollbarGap = Math.max(0, initialViewportWidth - root.getBoundingClientRect().width);
    const previousRootOverflow = root.style.overflow;
    const previousScrollbarGap = root.style.getPropertyValue("--document-scrollbar-gap");
    const previousRootScrollBehavior = root.style.scrollBehavior;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyWidth = body.style.width;
    const previousTouchAction = body.style.touchAction;
    const returnFocus = returnFocusRef.current;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    // Keep the document's scroll coordinate and fractional content width intact.
    // Fixing the body resets scrollY and invalidates scroll-driven background UI.
    const updateLockedWidth = () => {
      if (scrollbarGap <= 0) return;
      body.style.width = `${Math.max(0, bodyWidth + (window.innerWidth - initialViewportWidth))}px`;
    };
    if (scrollbarGap > 0) {
      updateLockedWidth();
      root.style.setProperty("--document-scrollbar-gap", `${scrollbarGap}px`);
      window.addEventListener("resize", updateLockedWidth);
    }

    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeBooking();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])',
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
      window.removeEventListener("resize", updateLockedWidth);
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = previousRootOverflow;
      root.style.scrollBehavior = "auto";
      body.style.overflow = previousBodyOverflow;
      body.style.width = previousBodyWidth;
      body.style.touchAction = previousTouchAction;
      if (previousScrollbarGap) root.style.setProperty("--document-scrollbar-gap", previousScrollbarGap);
      else root.style.removeProperty("--document-scrollbar-gap");
      if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);
      root.style.scrollBehavior = previousRootScrollBehavior;
      returnFocus?.focus({ preventScroll: true });
    };
  }, [bookingActive, closeBooking]);

  useEffect(() => {
    if (phase !== "open" || calendarLoaded) return;
    const fallbackTimer = window.setTimeout(() => {
      calendarNeedsResetRef.current = true;
      setCalendarSlow(true);
    }, 8000);
    return () => window.clearTimeout(fallbackTimer);
  }, [calendarLoaded, phase]);

  useEffect(() => {
    const handleCalendlyMessage = (event: MessageEvent) => {
      if (
        event.origin !== CALENDLY_ORIGIN
        || event.source !== calendarFrameRef.current?.contentWindow
        || !event.data
        || typeof event.data !== "object"
      ) return;
      const message = event.data as { event?: unknown; payload?: { height?: unknown } };
      const calendlyEvent = message.event;
      if (calendlyEvent === "calendly.page_height") {
        // Warm the snug initial size offscreen. Once open, retain that viewport:
        // step-height messages otherwise resize the iframe that measured them.
        if (bookingActiveRef.current) return;
        const rawHeight = message.payload?.height;
        const nextHeight = typeof rawHeight === "string"
          ? Number(rawHeight.trim().replace(/px$/, "")) : Number(rawHeight);
        if (Number.isFinite(nextHeight) && nextHeight >= 320 && nextHeight <= 2400) {
          setCalendarHeight(Math.ceil(nextHeight));
        }
        return;
      }
      // The iframe's load event only confirms its shell, not a painted calendar.
      if (calendlyEvent === "calendly.event_type_viewed"
        || calendlyEvent === "calendly.date_and_time_selected"
        || calendlyEvent === "calendly.event_scheduled") {
        setCalendarLoaded(true);
        setCalendarSlow(false);
      }
      if (calendlyEvent === "calendly.event_type_viewed") setCalendarFlow("calendar");
      if (calendlyEvent === "calendly.date_and_time_selected") {
        calendarNeedsResetRef.current = true;
        setCalendarFlow("details");
      }
      if (calendlyEvent === "calendly.event_scheduled") {
        calendarNeedsResetRef.current = true;
        setCalendarFlow("confirmation");
        void refreshAvailability(true);
      }
    };

    window.addEventListener("message", handleCalendlyMessage);
    return () => window.removeEventListener("message", handleCalendlyMessage);
  }, [refreshAvailability]);

  const contextValue = useMemo<BookingContextValue>(() => ({
    availabilityLabel,
    availabilityStatus,
    openBooking,
    prepareCalendar,
  }), [availabilityLabel, availabilityStatus, openBooking, prepareCalendar]);

  return (
    <BookingContext.Provider value={contextValue}>
      {children}
      <div
        className="booking-overlay editorial-overlay"
        data-state={phase}
        role="presentation"
        aria-hidden={phase !== "open"}
        inert={phase !== "open" ? true : undefined}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === "opacity" && phase === "closing") setPhase("closed");
        }}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) closeBooking();
        }}
      >
        <div
          ref={dialogRef}
          className="booking-dialog editorial-panel"
          data-lenis-prevent
          role="dialog"
          aria-modal={phase === "open" ? "true" : undefined}
          aria-labelledby="booking-title"
        >
          <span
            className="overlay-focus-sentinel"
            tabIndex={phase === "open" ? 0 : -1}
            onFocus={() => {
              if (calendarFrameRef.current) calendarFrameRef.current.focus();
              else closeButtonRef.current?.focus();
            }}
          />
          <h2 id="booking-title" className="sr-only">Book a 30-minute call with Sarthak</h2>
          <div className="booking-topbar">
            <p className="booking-availability" aria-live="polite">
              <i data-availability={availabilityStatus} aria-hidden="true" />
              <span>{availabilityLabel}</span>
            </p>
            <ModalCloseButton ref={closeButtonRef} className="booking-close" onClick={closeBooking} aria-label="Close booking calendar" />
          </div>
          <p className="sr-only" role="status">
            {phase === "open" && !calendarLoaded ? (calendarSlow ? "Calendar taking longer than expected." : "Loading calendar…") : ""}
          </p>
          <div className="booking-calendar" data-flow={calendarFlow} data-ready={calendarLoaded ? "true" : "false"} aria-busy={!calendarLoaded}
            style={calendarHeight ? { "--booking-calendar-height": `${calendarHeight}px` } as CSSProperties : undefined}>
            <div className="booking-loading-state" data-ready={calendarLoaded ? "true" : "false"} data-slow={calendarSlow ? "true" : "false"} aria-hidden={calendarLoaded}>
              <div className="booking-loader-copy" aria-hidden="true">
                <span className="booking-progress" />
                <p className="booking-loading">Loading calendar&hellip;</p>
                <p className="booking-loading-caption">30-minute call with Sarthak</p>
              </div>
              {calendarSlow && phase === "open" ? <p className="booking-fallback">Calendar taking longer than expected. <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Open Calendly <span aria-hidden="true"><ActionArrow /></span></a></p> : null}
            </div>
            {calendarPrepared ? (
              <iframe
                key={calendarSession}
                ref={calendarFrameRef}
                src={embedUrl}
                title="Book a 30-minute call with Sarthak"
                loading="eager"
                onFocus={markCalendarInteraction}
                tabIndex={phase === "open" ? 0 : -1}
              />
            ) : null}
          </div>
          <span
            className="overlay-focus-sentinel"
            tabIndex={phase === "open" ? 0 : -1}
            onFocus={() => closeButtonRef.current?.focus()}
          />
        </div>
      </div>
    </BookingContext.Provider>
  );
}

export function BookingTrigger({
  children,
  onClick,
  onFocus,
  onPointerDown,
  onPointerEnter,
  ...props
}: ComponentPropsWithoutRef<"button">) {
  const context = useBookingContext();

  return (
    <button
      type="button"
      {...props}
      onFocus={(event) => {
        onFocus?.(event);
        if (!event.defaultPrevented) context.prepareCalendar();
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (!event.defaultPrevented) context.prepareCalendar();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) context.prepareCalendar();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.openBooking(event.currentTarget);
      }}
    >
      {children}
    </button>
  );
}
