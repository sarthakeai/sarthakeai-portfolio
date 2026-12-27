"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ActionArrow } from "./ActionArrow";
import { CheckMark, PriceOdometer, PricingSwitch } from "./PriceOdometer";
import {
  COMPLEXITY_OPTIONS,
  findPricingPackage,
  formatUsd,
  getPackageItems,
  MODE_OPTIONS,
  monthlyPackages,
  singlePackages,
  type ComplexityTierSlug,
  type FinderFormat,
  type FinderTuple,
  type PricingMode,
  type PricingPackage,
} from "./pricing-data";

const getCardHref = (pkg: PricingPackage, complexity: ComplexityTierSlug) =>
  pkg.hasComplexity ? `/pricing/${pkg.slug}?tier=${complexity}` : `/pricing/${pkg.slug}`;

export function PricingTrio({
  variant = "page",
  finderFormats,
  finderSteps,
  headerSlot,
  testStripSlot,
  workflowNoteSlot,
  homeFootSlot,
  compareSingleHeadSlot,
  compareMonthlyHeadSlot,
  compareHintSlot,
  compareSingleSlot,
  compareMonthlySlot,
}: {
  variant?: "home" | "page";
  finderFormats: readonly (readonly [FinderFormat, string])[];
  finderSteps: Record<FinderFormat, readonly FinderTuple[]>;
  headerSlot?: ReactNode;
  testStripSlot?: ReactNode;
  workflowNoteSlot?: ReactNode;
  homeFootSlot?: ReactNode;
  compareSingleHeadSlot?: ReactNode;
  compareMonthlyHeadSlot?: ReactNode;
  compareHintSlot?: ReactNode;
  compareSingleSlot?: ReactNode;
  compareMonthlySlot?: ReactNode;
}) {
  const [mode, setMode] = useState<PricingMode>("single");
  const [renderedMode, setRenderedMode] = useState<PricingMode>("single");
  const [phase, setPhase] = useState<"idle" | "leaving" | "entering">("idle");
  const [complexity, setComplexity] = useState<ComplexityTierSlug>("standard");
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderFormat, setFinderFormat] = useState<FinderFormat | null>(null);
  const [finderChoice, setFinderChoice] = useState<FinderTuple | null>(null);
  const timersRef = useRef<number[]>([]);
  const spotRectRef = useRef<DOMRect | null>(null);
  const spotGlowRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => () => timersRef.current.forEach((id) => window.clearTimeout(id)), []);

  function switchMode(next: PricingMode) {
    if (next === mode) return;
    setMode(next);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRenderedMode(next);
      setPhase("idle");
      return;
    }
    setPhase("leaving");
    timersRef.current.push(
      window.setTimeout(() => {
        setRenderedMode(next);
        setPhase("entering");
        timersRef.current.push(window.setTimeout(() => setPhase("idle"), 380));
      }, 135),
    );
  }

  function handleFinderOption(opt: FinderTuple) {
    setFinderChoice(opt);
    if (opt[5]) setComplexity(opt[5]);
    if (opt[4] !== mode) switchMode(opt[4]);
  }

  function handleSpotlightEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    spotRectRef.current = event.currentTarget.getBoundingClientRect();
  }

  function handleSpotlightMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !spotGlowRef.current) return;
    const rect = spotRectRef.current ?? event.currentTarget.getBoundingClientRect();
    spotGlowRef.current.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    spotGlowRef.current.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  const packages = renderedMode === "monthly" ? monthlyPackages : singlePackages;
  const matchedSlug = finderChoice ? finderChoice[3] : null;
  const matchedPkg = matchedSlug ? findPricingPackage(matchedSlug) : null;
  const gridClass = `pricing-grid pricing-grid--3${phase === "idle" ? "" : ` is-${phase}`}`;
  const isPage = variant === "page";

  return (
    <div className={`pricing-system pricing-system--${variant}`}>
      <header className="pricing-hero" data-page-intro={isPage ? "" : undefined} data-reveal={!isPage ? "" : undefined}>
        {headerSlot}

        <div className="pricing-controls">
          <PricingSwitch options={MODE_OPTIONS} value={mode} onChange={switchMode} ariaLabel="Billing mode" role="tablist" />
          <button
            type="button"
            className="pricing-finder-toggle"
            aria-expanded={finderOpen}
            aria-controls="pricing-finder-panel"
            onClick={() => setFinderOpen((o) => !o)}
          >
            <span className="pricing-finder-toggle__dot" aria-hidden="true" />
            <span>Not sure which fits? Find your package</span>
            <svg className={`pricing-finder-toggle__chev ${finderOpen ? "is-open" : ""}`.trim()} width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div id="pricing-finder-panel" className="pricing-finder-collapse" data-open={finderOpen ? "true" : "false"} aria-hidden={!finderOpen}>
          <div className="pricing-finder-collapse__inner">
            <div className="pricing-finder-box">
              <div className="pricing-finder-step">
                <p className="pricing-finder-step__label"><span>01</span> What are you editing?</p>
                <div className="pricing-finder-chips" role="group" aria-label="Choose format">
                  {finderFormats.map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={`pricing-finder-chip ${finderFormat === id ? "is-active" : ""}`.trim()}
                      aria-pressed={finderFormat === id}
                      tabIndex={finderOpen ? 0 : -1}
                      onClick={() => { setFinderFormat(id); setFinderChoice(null); }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {finderFormat ? (
                <div className="pricing-finder-step">
                  <p className="pricing-finder-step__label"><span>02</span> Scope &amp; cadence</p>
                  <div className="pricing-finder-chips" role="group" aria-label="Choose scope">
                    {finderSteps[finderFormat].map((opt) => (
                      <button
                        key={opt[0]}
                        type="button"
                        className={`pricing-finder-chip ${finderChoice?.[0] === opt[0] ? "is-active" : ""}`.trim()}
                        aria-pressed={finderChoice?.[0] === opt[0]}
                        tabIndex={finderOpen ? 0 : -1}
                        onClick={() => handleFinderOption(opt)}
                      >
                        <span>{opt[1]}</span>
                        <span className="pricing-finder-chip__hint">{opt[2]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {finderChoice && matchedPkg ? (
                <div className="pricing-finder-result" role="status" aria-live="polite">
                  <div className="pricing-finder-result__copy">
                    <span className="pricing-finder-result__tag">Best fit</span>
                    <strong>{matchedPkg.name}</strong>
                    <p>{finderChoice[6]}</p>
                  </div>
                  <div className="pricing-finder-result__actions">
                    <a className="pricing-finder-go" href={getCardHref(matchedPkg, finderChoice[5] ?? complexity)} tabIndex={finderOpen ? 0 : -1}>
                      <span>Continue</span>
                      <ActionArrow />
                    </a>
                    <button type="button" className="pricing-finder-reset" tabIndex={finderOpen ? 0 : -1} onClick={() => { setFinderFormat(null); setFinderChoice(null); }}>
                      Reset
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div
        className={gridClass}
        role="tabpanel"
        aria-label={`${renderedMode === "monthly" ? "Monthly" : "One-Off"} packages`}
        data-page-intro={isPage ? "body" : undefined}
        data-reveal=""
      >
        {packages.map((pkg, idx) => {
          const activeTier = pkg.hasComplexity && pkg.tiers ? pkg.tiers[complexity] : null;
          const displayPrice = activeTier ? formatUsd(activeTier.baseUsd) : pkg.baseUsd !== null ? formatUsd(pkg.baseUsd) : "Custom";
          const matchState = matchedSlug ? (matchedSlug === pkg.slug ? "yes" : "dim") : undefined;
          const href = getCardHref(pkg, complexity);

          return (
            <article
              key={pkg.slug}
              className={`pricing-card ${pkg.spotlight ? "pricing-card--spotlight" : ""}`.trim()}
              data-match={matchState}
              style={{ "--stagger": idx } as CSSProperties}
              onPointerEnter={pkg.spotlight ? handleSpotlightEnter : undefined}
              onPointerMove={pkg.spotlight ? handleSpotlightMove : undefined}
              onPointerLeave={pkg.spotlight ? () => { spotRectRef.current = null; } : undefined}
            >
              {pkg.spotlight ? (
                <>
                  <span className="pricing-card__rim" aria-hidden="true" />
                  <span ref={spotGlowRef} className="pricing-card__glow" aria-hidden="true" />
                </>
              ) : null}
              <span className="pricing-match-badge" aria-hidden={matchState !== "yes"}>Best fit</span>

              <div className="pricing-card__top">
                <div className="pricing-card__title-row">
                  <h3 className="pricing-card__name"><a className="pricing-card__name-link" href={href}>{pkg.name}</a></h3>
                  {pkg.popular ? <span className="pricing-popular-pill"><span className="pricing-live-dot" aria-hidden="true" /><span className="pricing-popular-pill__label">Popular</span></span> : null}
                </div>
                <p className="pricing-card__role">{pkg.role}</p>
              </div>

              <div className="pricing-card__price-slot">
                {pkg.hasComplexity ? (
                  <div className="pricing-card__cpx-wrap">
                    <PricingSwitch
                      options={COMPLEXITY_OPTIONS}
                      value={complexity}
                      onChange={setComplexity}
                      ariaLabel={`${pkg.name} complexity`}
                      size="sm"
                      className={pkg.spotlight ? "pricing-seg--on-dark" : ""}
                    />
                  </div>
                ) : <p className="pricing-card__from">{pkg.fromLabel || "\u00A0"}</p>}

                <div className="pricing-price-lockup">
                  {pkg.isHybrid ? <span className="pricing-price-prefix">From</span> : null}
                  <PriceOdometer value={displayPrice} />
                  {pkg.suffix ? <span className="pricing-price-suffix">{pkg.suffix}</span> : null}
                </div>
              </div>

              <div className="pricing-card__cta-slot">
                <a className={`pricing-cta pricing-cta--${pkg.spotlight ? "primary" : "secondary"}`} href={href}>{pkg.cta}</a>
              </div>

              <div className="pricing-card__list-slot">
                {pkg.inherit ? <p className="pricing-card__inherit">{pkg.inherit}</p> : null}
                <ul className="pricing-list">
                  {getPackageItems(pkg, complexity).map((item) => (
                    <li className="pricing-list__item" key={item}><CheckMark /><span>{item}</span></li>
                  ))}
                </ul>
              </div>

              <p className="pricing-card__foot">{pkg.foot}</p>
            </article>
          );
        })}
      </div>

      {testStripSlot ? (
        <div
          className="pricing-test-strip"
          data-match={matchedSlug ? (matchedSlug === "test-edit" ? "yes" : "dim") : undefined}
          data-reveal=""
        >
          {testStripSlot}
        </div>
      ) : null}

      {workflowNoteSlot}

      {homeFootSlot}

      {variant === "page" && (compareSingleSlot || compareMonthlySlot) ? (
        <section className="pricing-compare" aria-labelledby="pricing-compare-title" data-reveal="">
          {renderedMode === "monthly" ? compareMonthlyHeadSlot : compareSingleHeadSlot}
          {compareHintSlot}
          <div className="pricing-compare__frame">
            <div className={`pricing-compare__wrap ${phase === "entering" ? "is-swapping" : ""}`.trim()}>
              {renderedMode === "monthly" ? compareMonthlySlot : compareSingleSlot}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
