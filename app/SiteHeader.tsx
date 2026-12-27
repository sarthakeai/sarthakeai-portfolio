"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Native home navigation avoids Vinext's production RSC prefetch failure. */

import { ActionArrow } from "./ActionArrow";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { Briefcase, InstagramLogo, LinkedinLogo, XLogo, YoutubeLogo } from "./UiIcons";
import { BookingTrigger, useBookingAvailability, useBookingAvailabilityStatus } from "./BookingExperience";
import { ThemeToggle } from "./ThemeToggle";
import { getDocumentScrollTop } from "./document-scroll-lock";

const links = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const mobileLinks = links;
const homepageSectionTargets = new Map([
  ["#work", "#work"],
  ["#about", "#about"],
  ["#youtube", "#youtube"],
  ["#contact", "#contact"],
]);
// The 20px glass blur can sample the marquee before it reaches the visible bar.
const CLIENT_LOGO_GLASS_MARGIN = 60;

const mobileSocials = [
  { href: "https://www.instagram.com/sarthak.eai", label: "Instagram", icon: InstagramLogo },
  { href: "https://x.com/sarthakeai", label: "X", icon: XLogo },
  { href: "https://www.youtube.com/@sarthakeai", label: "YouTube", icon: YoutubeLogo },
  { href: "https://www.linkedin.com/in/sarthakeai", label: "LinkedIn", icon: LinkedinLogo },
  { href: "https://www.upwork.com/freelancers/~01a047caaf8c8ed5b6", label: "Upwork", icon: Briefcase },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPresent, setMenuPresent] = useState(false);
  const [selectedHref, setSelectedHref] = useState<string | null>(null);
  const [pendingMobileNavigation, setPendingMobileNavigation] = useState<{ hash: string; reducedMotion: boolean } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pastTimeline, setPastTimeline] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const navigationFrameRef = useRef<number | null>(null);
  const availabilityLabel = useBookingAvailability();
  const availabilityStatus = useBookingAvailabilityStatus();

  useEffect(() => {
    // Browser scroll restoration and the startup top reset can disagree during
    // reload. Those initial corrections must not slide the bar across the page.
    const events = ["pointerdown", "touchstart", "wheel", "keydown"] as const;
    const enableScrollMotion = () => {
      headerRef.current?.setAttribute("data-scroll-interacted", "true");
      events.forEach(event => window.removeEventListener(event, enableScrollMotion));
    };
    events.forEach(event => window.addEventListener(event, enableScrollMotion, { passive: true }));
    return () => events.forEach(event => window.removeEventListener(event, enableScrollMotion));
  }, []);

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [pathname]);

  const isCurrentLink = (href: string) => href === "/work"
    ? pathname === "/work" || pathname.startsWith("/work/")
    : href === "/services"
      ? pathname === "/services" || pathname.startsWith("/services/")
      : href === "/pricing"
        ? pathname === "/pricing" || pathname.startsWith("/pricing/")
        : pathname === "/" && activeHash === href.slice(1);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 50rem)");
    const sync = () => {
      setIsMobile(media.matches);
      if (!media.matches) {
        setMenuOpen(false);
        setMenuPresent(false);
      }
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => {
    if (pathname !== "/") return;
    const header = headerRef.current;
    const strip = document.querySelector(".client-strip");
    if (!header || !strip) return;

    const desktop = window.matchMedia("(min-width: 50.0625rem)");
    let observer: IntersectionObserver | null = null;
    const updateBand = () => {
      observer?.disconnect();
      observer = null;
      if (!desktop.matches) {
        header.removeAttribute("data-over-client-logos");
        return;
      }
      const bottom = header.offsetHeight + CLIENT_LOGO_GLASS_MARGIN;
      const logoBox = strip.getBoundingClientRect();
      header.toggleAttribute("data-over-client-logos", logoBox.top <= bottom && logoBox.bottom >= -CLIENT_LOGO_GLASS_MARGIN);
      const nextObserver = new IntersectionObserver(([entry]) => {
        if (observer === nextObserver && entry) header.toggleAttribute("data-over-client-logos", entry.isIntersecting);
      }, { rootMargin: `${CLIENT_LOGO_GLASS_MARGIN}px 0px ${bottom - document.documentElement.clientHeight}px 0px` });
      observer = nextObserver;
      nextObserver.observe(strip);
    };
    updateBand();
    window.addEventListener("resize", updateBand, { passive: true });
    return () => {
      window.removeEventListener("resize", updateBand);
      observer?.disconnect();
      observer = null;
      header.removeAttribute("data-over-client-logos");
    };
  }, [pathname]);

  useEffect(() => {
    const mobileMedia = window.matchMedia("(max-width: 50rem)");
    let frame = 0;
    let previousScrolled: boolean | undefined;
    let previousPassed: boolean | undefined;

    const updateScrollState = () => {
      const scrollTop = getDocumentScrollTop();
      const nextScrolled = scrollTop > 20;
      if (nextScrolled !== previousScrolled) {
        previousScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }
      // Read the saved document position while a modal fixes the body, too.
      const nextPassed = mobileMedia.matches && scrollTop > 1;
      if (nextPassed !== previousPassed) {
        previousPassed = nextPassed;
        setPastTimeline(nextPassed);
      }
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateScrollState();
      });
    };

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    mobileMedia.addEventListener("change", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      mobileMedia.removeEventListener("change", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;
    if (performance.getEntriesByType("navigation").some((entry) => (entry as PerformanceNavigationTiming).type === "back_forward")) return;
    const target = homepageSectionTargets.get(window.location.hash);
    if (!target) return;
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(target)?.scrollIntoView({ behavior: "auto", block: "start" });
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useLayoutEffect(() => {
    if (!menuPresent || !isMobile) return;
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousScrollbarGap = root.style.getPropertyValue("--document-scrollbar-gap");
    const previousBodyWidth = body.style.width;
    const previousBodyOverflow = body.style.overflow;
    const previousTouchAction = body.style.touchAction;
    // Do not toggle scrollbar-gutter: that changes the vw basis used by fluid
    // typography. Retain the measured border-box width directly: subtracting a
    // fractional scrollbar gap via padding rounds differently and moves SVG ticks.
    const scrollbarGap = getComputedStyle(root).scrollbarGutter.includes("stable")
      ? 0 : Math.max(0, window.innerWidth - root.getBoundingClientRect().width);
    const bodyWidth = body.getBoundingClientRect().width;
    const initialViewportWidth = window.innerWidth;
    const updateLockedWidth = () => {
      if (scrollbarGap <= 0) return;
      // Preserve fractional scrollbar compensation while a phone unfolds or rotates.
      body.style.width = `${Math.max(0, bodyWidth + window.innerWidth - initialViewportWidth)}px`;
    };
    const fixedHeader = headerRef.current && getComputedStyle(headerRef.current).position === "fixed";
    if (scrollbarGap > 0) {
      updateLockedWidth();
      window.addEventListener("resize", updateLockedWidth);
      if (fixedHeader) root.style.setProperty("--document-scrollbar-gap", `${scrollbarGap}px`);
    }
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";

    const focusables = () => Array.from(headerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter((element) => element.offsetParent !== null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items.at(-1);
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
      root.style.overflow = previousRootOverflow;
      body.style.width = previousBodyWidth;
      if (previousScrollbarGap) root.style.setProperty("--document-scrollbar-gap", previousScrollbarGap);
      else root.style.removeProperty("--document-scrollbar-gap");
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousTouchAction;
      window.removeEventListener("resize", updateLockedWidth);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobile, menuPresent]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let frame = 0;
    // Paint the covered, resting state before revealing content. This also
    // restarts the entrance when reopening after visibility was hidden.
    if (menuOpen) {
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => { nav.dataset.revealed = "true"; });
      });
    } else {
      delete nav.dataset.revealed;
    }
    return () => window.cancelAnimationFrame(frame);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen || !menuPresent) return;
    const nav = navRef.current;
    if (!nav) return;
    // Keep scroll locking and the header's fixed containing block unchanged
    // until the overlay itself has finished fading (not a child transition).
    const finish = () => {
      setMenuPresent(false);
      menuButtonRef.current?.focus({ preventScroll: true });
    };
    const onEnd = (event: TransitionEvent) => {
      if (event.target === nav && event.propertyName === "opacity") finish();
    };
    nav.addEventListener("transitionend", onEnd);
    const duration = Number.parseFloat(getComputedStyle(nav).transitionDuration) * 1000;
    // Covers zero-duration styles, background tabs and interrupted transitions.
    const timer = window.setTimeout(finish, duration + 50);
    return () => {
      window.clearTimeout(timer);
      nav.removeEventListener("transitionend", onEnd);
    };
  }, [menuOpen, menuPresent]);

  useEffect(() => {
    if (menuPresent || !pendingMobileNavigation || pathname !== "/") return;

    let attempts = 0;
    const scrollWhenReady = () => {
      const destination = document.querySelector<HTMLElement>(pendingMobileNavigation.hash);
      if (destination) {
        if (window.location.hash !== pendingMobileNavigation.hash) window.history.pushState(null, "", pendingMobileNavigation.hash);
        destination.scrollIntoView({ behavior: pendingMobileNavigation.reducedMotion ? "auto" : "smooth", block: "start" });
        navigationFrameRef.current = null;
        setPendingMobileNavigation(null);
        setSelectedHref(null);
        return;
      }

      attempts += 1;
      if (attempts < 60) {
        navigationFrameRef.current = window.requestAnimationFrame(scrollWhenReady);
        return;
      }

      navigationFrameRef.current = null;
      setPendingMobileNavigation(null);
      setSelectedHref(null);
    };

    navigationFrameRef.current = window.requestAnimationFrame(scrollWhenReady);

    return () => {
      if (navigationFrameRef.current !== null) window.cancelAnimationFrame(navigationFrameRef.current);
      navigationFrameRef.current = null;
    };
  }, [menuPresent, pathname, pendingMobileNavigation]);

  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    if (navigationFrameRef.current !== null) window.cancelAnimationFrame(navigationFrameRef.current);
  }, []);

  const clearNavigationTimers = () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    if (navigationFrameRef.current !== null) window.cancelAnimationFrame(navigationFrameRef.current);
    closeTimerRef.current = null;
    scrollTimerRef.current = null;
    navigationFrameRef.current = null;
    setPendingMobileNavigation(null);
  };

  const closeMenu = () => {
    clearNavigationTimers();
    setSelectedHref(null);
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    clearNavigationTimers();
    setSelectedHref(null);
    if (!menuOpen) setMenuPresent(true);
    setMenuOpen((open) => !open);
  };

  const navigateHome = (event: MouseEvent<HTMLAnchorElement>) => {
    closeMenu();
    if (pathname !== "/") return;

    event.preventDefault();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.history.replaceState(null, "", "/");
    setActiveHash("");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const navigateFromHeader = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    closeMenu();

    const hash = href.startsWith("/#") ? href.slice(1) : null;
    if (!hash || pathname !== "/") return;

    const destination = document.querySelector<HTMLElement>(hash);
    if (!destination) return;

    event.preventDefault();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    setActiveHash(hash);
    destination.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const navigateFromMenu = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === "/work" || href === "/services" || href === "/pricing") {
      closeMenu();
      return;
    }

    event.preventDefault();
    if (selectedHref !== null) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clearNavigationTimers();
    setSelectedHref(href);

    if (href.startsWith("/#")) {
      const hash = href.slice(1);
      setActiveHash(hash);
      setMenuOpen(false);
      if (pathname !== "/") {
        window.location.assign(href);
        return;
      }

      // Closing the menu first releases the body scroll lock. Queue the
      // section scroll for the committed, unlocked layout.
      setPendingMobileNavigation({ hash, reducedMotion });
      return;
    }

    closeTimerRef.current = window.setTimeout(() => {
      setMenuOpen(false);
      closeTimerRef.current = null;
    }, reducedMotion ? 0 : 80);

    scrollTimerRef.current = window.setTimeout(() => {
      const isHomepageAnchor = href.startsWith("/#");
      if (!isHomepageAnchor || window.location.pathname !== "/") {
        window.location.assign(href);
        return;
      }
      const hash = href.slice(1);
      const destination = document.querySelector<HTMLElement>(hash);
      if (destination) {
        if (window.location.hash !== hash) window.history.pushState(null, "", hash);
        destination.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
      setSelectedHref(null);
      scrollTimerRef.current = null;
    }, reducedMotion ? 0 : 320);
  };

  return (
    <header ref={headerRef} className={`site-header${pathname === "/" ? " is-timeline-aware" : ""}${pastTimeline ? " is-past-timeline" : ""}${scrolled ? " is-scrolled" : ""}${menuPresent ? " menu-present" : ""}${menuOpen ? " menu-open" : ""}`}>
      <div className="site-header-inner">
      <a className="brand" href="/" aria-label="Sarthak, home" onClick={navigateHome}>
        <span className="brand-signature brand-logo-only" aria-hidden="true" />
      </a>
      <nav className="nav nav-desktop" aria-label="Primary navigation" aria-hidden={isMobile ? true : undefined} inert={isMobile ? true : undefined}>
        {links.map((link) => <a key={link.href} href={link.href} aria-current={isCurrentLink(link.href) ? (link.href === "/work" || link.href === "/services" || link.href === "/pricing") ? "page" : "location" : undefined} onClick={(event) => navigateFromHeader(event, link.href)}>{link.label}</a>)}
        <span className="nav-divider" aria-hidden="true" />
        <BookingTrigger className="nav-cta availability-cta" aria-label={`${availabilityLabel}. Book a call with Sarthak`}>
          <i className="availability-dot" data-availability={availabilityStatus} aria-hidden="true" />
          <span className="availability-label"><span>{availabilityLabel}</span></span>
        </BookingTrigger>
      </nav>
      <nav ref={navRef} id="primary-navigation" className="mobile-nav" data-lenis-prevent aria-label="Mobile navigation" aria-hidden={!isMobile || !menuOpen} inert={!isMobile || !menuOpen ? true : undefined}>
        <div className="mobile-nav-content">
          <span className="mobile-nav-label">Menu</span>
          <div className="mobile-nav-list">
            {mobileLinks.map((link, index) => (
              <a className={`mobile-nav-item${link.href === "/#contact" ? " mobile-nav-cta" : ""}${selectedHref === link.href ? " is-selected" : ""}`} key={link.href} href={link.href} aria-current={isCurrentLink(link.href) ? (link.href === "/work" || link.href === "/services" || link.href === "/pricing") ? "page" : "location" : undefined} onClick={(event) => navigateFromMenu(event, link.href)}>
                <span className="mobile-nav-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="mobile-nav-text">{link.label}</span>
                <span className="mobile-nav-arrow" aria-hidden="true"><ActionArrow /></span>
              </a>
            ))}
          </div>
          <div className="mobile-nav-spacer" aria-hidden="true" />
          <div className="mobile-nav-utility">
            <BookingTrigger className="mobile-availability" aria-label={`${availabilityLabel}. Book a call with Sarthak`}><i data-availability={availabilityStatus} aria-hidden="true" /><span>{availabilityLabel}</span></BookingTrigger>
            <div className="mobile-nav-socials">
              {mobileSocials.map((social) => {
                const SocialIcon = social.icon;
                return <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.label}, opens in a new tab`}><SocialIcon aria-hidden="true" weight="regular" /></a>;
              })}
            </div>
          </div>
        </div>
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <button ref={menuButtonRef} className="menu" type="button" onClick={toggleMenu} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="primary-navigation">
          <svg width="24" height="20" viewBox="0 0 24 20" stroke="currentColor" strokeWidth="1" aria-hidden="true" focusable="false">
            <line x1="0" y1="6.5" x2="24" y2="6.5" />
            <line x1="0" y1="14.5" x2="24" y2="14.5" />
          </svg>
        </button>
      </div>
      </div>
    </header>
  );
}
