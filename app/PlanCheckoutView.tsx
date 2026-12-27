"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ActionArrow } from "./ActionArrow";
import { CALENDLY_URL, useBookingAvailability, useBookingAvailabilityStatus } from "./BookingExperience";
import { submitContactForm } from "./contact-form-submit.mjs";
import { CheckMark, PriceOdometer, PricingSwitch } from "./PriceOdometer";
import {
  COMPLEXITY_OPTIONS,
  computePackageQuote,
  findPricingPackage,
  HYBRID_DEFAULTS,
  MODE_OPTIONS,
  RATES,
  type ComplexityTierSlug,
  type PackageSlug,
  type PricingMode,
} from "./pricing-data";

type ActionMode = "message" | "call";
type FieldErrors = { name?: string; email?: string; message?: string };
export type CheckoutCopy = {
  briefPlaceholder: string;
  callDetailsLabel: string;
  attachedCall: string;
  attachedMsg: string;
  addonsTitle: string;
  thumbLabel: string;
  quoted: string;
  bookCall: string;
  alsoCall: string;
  callStatus: string;
  footageLabel: string;
  errName: string;
  errEmail: string;
  errMsg: string;
};

const actionOptions = [
  { value: "message" as const, label: "Send message" },
  { value: "call" as const, label: "Book a call" },
] as const;

function StepperRow({
  title,
  sub,
  saving,
  val,
  min,
  max,
  label,
  onChange,
}: {
  title: string;
  sub: string;
  saving?: boolean;
  val: number;
  min: number;
  max: number;
  label: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="plan-stepper-row">
      <div className="plan-stepper__info">
        <strong>{title}</strong>
        <span className={saving ? "is-saving" : undefined}>{sub}</span>
      </div>
      <div className="plan-stepper__ctrl">
        <button type="button" aria-label={`Less ${title}`} disabled={val <= min} onClick={() => onChange(Math.max(min, val - 1))}>−</button>
        <output aria-live="polite">{label}</output>
        <button type="button" aria-label={`More ${title}`} disabled={val >= max} onClick={() => onChange(Math.min(max, val + 1))}>+</button>
      </div>
    </div>
  );
}

export function PlanCheckoutView({
  initialSlug,
  h1Override,
  breadcrumbSlot,
  backSlot,
  detailsToggleSlot,
  termsSlot,
  footSlot,
  errorSlot,
  callTrustSlot,
  msgTrustPrefixSlot,
  copy,
}: {
  initialSlug: PackageSlug;
  h1Override?: string;
  breadcrumbSlot?: ReactNode;
  backSlot?: ReactNode;
  detailsToggleSlot?: ReactNode;
  termsSlot?: ReactNode;
  footSlot?: ReactNode;
  errorSlot?: ReactNode;
  callTrustSlot?: ReactNode;
  msgTrustPrefixSlot?: ReactNode;
  copy: CheckoutCopy;
}) {
  const initialPkg = findPricingPackage(initialSlug)!;
  const availabilityLabel = useBookingAvailability();
  const availabilityStatus = useBookingAvailabilityStatus();

  const [activeSlug, setActiveSlug] = useState<PackageSlug>(initialPkg.slug);
  const [complexity, setComplexity] = useState<ComplexityTierSlug>("standard");
  const [quantity, setQuantity] = useState<number>(initialPkg.quantityConfig?.defaultQty ?? 1);
  const [minutes, setMinutes] = useState(1);
  const [hybridLongForm, setHybridLongForm] = useState<number>(HYBRID_DEFAULTS.longForm);
  const [hybridShorts, setHybridShorts] = useState<number>(HYBRID_DEFAULTS.shorts);
  const [hybridMotionMins, setHybridMotionMins] = useState<number>(HYBRID_DEFAULTS.motionMins);
  const [rush, setRush] = useState(false);
  const [extra, setExtra] = useState(false);
  const [thumb, setThumb] = useState(false);
  const [actionMode, setActionMode] = useState<ActionMode>("message");
  const [callNotesOpen, setCallNotesOpen] = useState(false);
  const [planSwitched, setPlanSwitched] = useState(false);

  const [nameVal, setNameVal] = useState("");
  const [emailVal, setEmailVal] = useState("");
  const [msgVal, setMsgVal] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<"idle" | "sending" | "error">("idle");
  const [receipt, setReceipt] = useState<{ name: string; email: string } | null>(null);
  const inFlightRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activePkg = findPricingPackage(activeSlug) ?? initialPkg;
  const activePanel = receipt ? "receipt" : actionMode;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const panel = panelRefs.current[activePanel];
    if (!stage || !panel) return;
    let raf = 0;
    const sync = () => {
      const h = Math.ceil(panel.getBoundingClientRect().height);
      if (h > 0) stage.style.height = `${h}px`;
    };
    sync();
    if (!stage.dataset.animated) {
      raf = window.requestAnimationFrame(() => { stage.dataset.animated = "true"; });
    }
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(panel);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [activePanel, callNotesOpen]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tier") !== "complex") return;
    const frame = window.requestAnimationFrame(() => setComplexity("complex"));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const quote = computePackageQuote({
    slug: activePkg.slug,
    complexity,
    quantity,
    minutes,
    hybridLongForm,
    hybridShorts,
    hybridMotionMins,
    rush,
    extra,
    thumb,
  });

  function syncUrl(slug: PackageSlug, tier: ComplexityTierSlug) {
    if (typeof window === "undefined") return;
    const p = findPricingPackage(slug);
    window.history.replaceState(null, "", p?.hasComplexity && tier === "complex" ? `/pricing/${slug}?tier=complex` : `/pricing/${slug}`);
  }

  function handleModeFlip(nextMode: PricingMode) {
    if (nextMode === activePkg.mode || !activePkg.counterpartSlug) return;
    const nextSlug = activePkg.counterpartSlug;
    const nextPkg = findPricingPackage(nextSlug);
    setPlanSwitched(true);
    setActiveSlug(nextSlug);
    if (nextPkg?.quantityConfig) setQuantity(nextPkg.quantityConfig.defaultQty);
    if (nextPkg && nextPkg.rushUsd === undefined) setRush(false);
    if (nextPkg && nextPkg.extraLabel === undefined) setExtra(false);
    if (nextPkg && nextPkg.thumbUnitUsd === undefined) setThumb(false);
    setReceipt(null);
    syncUrl(nextSlug, complexity);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlightRef.current) return;
    const cleanName = nameVal.trim();
    const cleanEmail = emailVal.trim();
    const cleanMsg = msgVal.trim();
    const nextErrors: FieldErrors = {};
    if (!cleanName) nextErrors.name = copy.errName;
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) nextErrors.email = copy.errEmail;
    if (!cleanMsg) nextErrors.message = copy.errMsg;
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }

    setErrors({});
    setSubmitState("sending");
    inFlightRef.current = true;

    const fd = new FormData();
    fd.set("name", cleanName);
    fd.set("email", cleanEmail);
    fd.set("_subject", `Brief: ${quote.checkoutName} (${quote.priceFull}) - ${cleanName}`);
    if (honeypot) fd.set("_gotcha", honeypot);
    fd.set(
      "message",
      `[${quote.checkoutName} · ${quote.priceFull}${quote.addons.length ? ` · ${quote.addons.join(", ")}` : ""}]\n${window.location.href}\n\n${cleanMsg}`,
    );

    try {
      await submitContactForm(fd);
      setReceipt({ name: cleanName, email: cleanEmail });
      setSubmitState("idle");
    } catch {
      setSubmitState("error");
    } finally {
      inFlightRef.current = false;
    }
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (actionMode !== "message" || event.nativeEvent.isComposing || event.key !== "Enter" || (!event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    if (!inFlightRef.current) event.currentTarget.form?.requestSubmit();
  }

  const cleanName = nameVal.trim();
  const cleanEmail = emailVal.trim();
  const cleanNotes = msgVal.trim();
  const bookingUrl = new URL(CALENDLY_URL);
  if (cleanName) bookingUrl.searchParams.set("name", cleanName);
  if (cleanEmail) bookingUrl.searchParams.set("email", cleanEmail);
  bookingUrl.searchParams.set("a1", quote.calendlyPlanLine);
  if (cleanNotes) bookingUrl.searchParams.set("a2", cleanNotes);
  bookingUrl.searchParams.set("utm_source", "sarthakeai");
  bookingUrl.searchParams.set("utm_medium", "pricing");
  bookingUrl.searchParams.set("utm_campaign", `pricing_${activePkg.slug}`);

  const isCall = actionMode === "call";
  const packageSummaryLine = `${quote.checkoutName} · ${quote.priceFull}`;
  const attachedMeta = [quote.scopeSummary, quote.discountBadge, ...quote.addons].filter(Boolean).join(" · ");

  const hybridRows = [
    ["YouTube / Podcast / mo", `$${RATES.retainerStandard}–$${RATES.retainerComplex} each (-10%)`, hybridLongForm, 10, `${hybridLongForm}`, setHybridLongForm],
    ["Shorts / Reels / mo", `$${RATES.shortMonthly} each (-10%)`, hybridShorts, 30, `${hybridShorts}`, setHybridShorts],
    ["Brand Motion mins / mo", `$${RATES.hybridMotionPerMin}/min (-10%)`, hybridMotionMins, 10, `${hybridMotionMins} min`, setHybridMotionMins],
  ] as const;

  const renderField = (key: "name" | "email", label: string, placeholder: string, val: string, setVal: (v: string) => void, optional: boolean, type?: string) => {
    const id = optional ? `plan-call-${key}` : `plan-${key}`;
    return (
      <div className="plan-field">
        <label htmlFor={id}>{label} {optional ? <span className="plan-field__opt">(optional)</span> : null}</label>
        <input
          id={id}
          name={key}
          type={type}
          autoComplete={key}
          autoCapitalize={type === "email" ? "none" : undefined}
          spellCheck={type === "email" ? false : undefined}
          placeholder={placeholder}
          required={!optional}
          value={val}
          readOnly={submitState === "sending"}
          aria-invalid={!optional && errors[key] ? "true" : undefined}
          onChange={(e) => { setVal(e.target.value); if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined })); }}
        />
        {!optional && errors[key] ? <p className="plan-field__error">{errors[key]}</p> : null}
      </div>
    );
  };

  const renderFields = (optional: boolean) => (
    <>
      <div className="plan-brief-form__row">
        {renderField("name", "Name", "Full name", nameVal, setNameVal, optional)}
        {renderField("email", "Email", "Work email", emailVal, setEmailVal, optional, "email")}
      </div>
      <div className="plan-field">
        <label htmlFor={optional ? "plan-call-m" : "plan-m"}>{copy.footageLabel} {optional ? <span className="plan-field__opt">(optional)</span> : null}</label>
        <textarea
          id={optional ? "plan-call-m" : "plan-m"}
          name="message"
          rows={optional ? 2 : 4}
          enterKeyHint={optional ? undefined : "send"}
          placeholder={copy.briefPlaceholder}
          required={!optional}
          value={msgVal}
          readOnly={submitState === "sending"}
          aria-invalid={!optional && errors.message ? "true" : undefined}
          onKeyDown={handleTextareaKeyDown}
          onChange={(e) => { setMsgVal(e.target.value); if (errors.message) setErrors((p) => ({ ...p, message: undefined })); }}
        />
        {!optional && errors.message ? <p className="plan-field__error">{errors.message}</p> : null}
      </div>
    </>
  );

  const renderAddon = (active: boolean, label: string, meta: string, toggle: () => void) => (
    <button type="button" className="plan-addon-chip" aria-pressed={active} onClick={toggle}>
      <span className="plan-addon-chip__mark">{active ? "✓" : "+"}</span>
      <span>{label}</span>
      <span className="plan-addon-chip__meta">{meta}</span>
    </button>
  );

  return (
    <div className="plan-checkout-shell">
      {breadcrumbSlot}
      {backSlot}

      <div className="plan-checkout-grid">
        <section className="plan-summary" data-switched={planSwitched ? "true" : undefined} aria-labelledby="plan-title">
          {activePkg.hasComplexity || activePkg.counterpartSlug ? (
            <div className="plan-controls-bar">
              {activePkg.hasComplexity ? (
                <PricingSwitch
                  options={COMPLEXITY_OPTIONS}
                  value={complexity}
                  onChange={(next) => { setPlanSwitched(true); setComplexity(next); setReceipt(null); syncUrl(activePkg.slug, next); }}
                  ariaLabel="Edit complexity"
                  role="tablist"
                  size="sm"
                />
              ) : null}
              {activePkg.counterpartSlug ? (
                <PricingSwitch options={MODE_OPTIONS} value={activePkg.mode} onChange={handleModeFlip} ariaLabel="Billing mode" size="sm" />
              ) : null}
            </div>
          ) : null}

          <div key={`h-${activePkg.slug}-${complexity}`} className="plan-swap">
            <p className="kicker">{activePkg.eyebrow}</p>
            <h1 id="plan-title" className="plan-summary__title">{!planSwitched && h1Override ? h1Override : quote.checkoutName}</h1>
          </div>

          <div className="plan-summary__price">
            <PriceOdometer value={quote.displayPrice} />
            {quote.displayPriceMax ? (
              <>
                <span className="plan-summary__dash" aria-hidden="true">–</span>
                <PriceOdometer value={quote.displayPriceMax} />
              </>
            ) : null}
            {quote.suffix ? <span className="pricing-price-suffix">{quote.suffix}</span> : null}
            {quote.discountBadge ? <span className="plan-summary__pill">{quote.discountBadge}</span> : null}
            {quote.estTag ? <span className="plan-summary__tag">{quote.estTag}</span> : null}
          </div>

          {activePkg.quantityConfig && quote.quantity !== null ? (
            <div className="plan-stepper-box">
              <StepperRow
                title={activePkg.quantityConfig.label}
                saving={quote.savingsUsd > 0}
                sub={
                  activePkg.quantityConfig.bulkThreshold
                    ? quote.savingsUsd > 0
                      ? `${activePkg.quantityConfig.bulkDiscountPct}% bulk discount applied · saving $${quote.savingsUsd}`
                      : `Auto ${activePkg.quantityConfig.bulkDiscountPct}% off at ${activePkg.quantityConfig.bulkThreshold}+ ${activePkg.quantityConfig.unitPlural}`
                    : activePkg.slug === "shorts-pack"
                      ? `$${RATES.shortMonthly}/Short · saves $${RATES.shortSingle - RATES.shortMonthly} per clip`
                      : `$${complexity === "complex" ? RATES.retainerComplex : RATES.retainerStandard}/video · reserved weekly slots`
                }
                val={quote.quantity}
                min={activePkg.quantityConfig.min}
                max={activePkg.quantityConfig.max}
                label={`${quote.quantity} ${quote.quantity === 1 ? activePkg.quantityConfig.unitSingular : activePkg.quantityConfig.unitPlural}`}
                onChange={setQuantity}
              />
            </div>
          ) : null}

          {activePkg.perMinute ? (
            <div className="plan-stepper-box">
              <StepperRow
                title="Finished video length"
                sub={`$${RATES.brandMotionPerMin} per finished animated minute`}
                val={minutes}
                min={1}
                max={10}
                label={`${minutes} min`}
                onChange={setMinutes}
              />
            </div>
          ) : null}

          {activePkg.isHybrid ? (
            <div className="plan-stepper-box plan-mix-builder" role="group" aria-label="Build your monthly channel mix">
              {hybridRows.map(([title, sub, val, max, label, setter]) => (
                <StepperRow key={title} title={title} sub={sub} val={val} min={0} max={max} label={label} onChange={setter} />
              ))}
            </div>
          ) : null}

          {activePkg.rushUsd !== undefined || activePkg.extraLabel || activePkg.thumbUnitUsd !== undefined ? (
            <div className="plan-addons">
              <p className="plan-addons__label">{copy.addonsTitle}</p>
              <div className="plan-addons__chips">
                {activePkg.thumbUnitUsd !== undefined ? renderAddon(quote.thumbActive, copy.thumbLabel, quote.thumbChipMeta, () => setThumb((v) => !v)) : null}
                {activePkg.rushUsd !== undefined ? renderAddon(quote.rushActive, activePkg.rushLabel!, quote.rushMode === "fixed" && typeof activePkg.rushUsd === "number" ? `+$${activePkg.rushUsd}` : copy.quoted, () => setRush((v) => !v)) : null}
                {activePkg.extraLabel ? renderAddon(quote.extraActive, activePkg.extraLabel, quote.extraChipMeta, () => setExtra((v) => !v)) : null}
              </div>
            </div>
          ) : null}
        </section>

        <aside className="plan-action-card" aria-label="Send your brief or book a call">
          <PricingSwitch
            options={actionOptions}
            value={actionMode}
            onChange={(next) => { setActionMode(next); setReceipt(null); }}
            ariaLabel="Choose how to start"
            role="tablist"
            className="plan-action-switch"
          />

          <div className="plan-attached-chip" aria-live="polite">
            <span className="plan-attached-chip__icon" aria-hidden="true"><CheckMark className="plan-attached-chip__svg" /></span>
            <span className="plan-attached-chip__body">
              <span className="plan-attached-chip__label">
                {isCall ? copy.attachedCall : copy.attachedMsg}
              </span>
              <strong className="plan-attached-chip__value">{packageSummaryLine}</strong>
              {attachedMeta ? <span className="plan-attached-chip__addons">{attachedMeta}</span> : null}
            </span>
          </div>

          <div ref={stageRef} className="plan-action-stage">
            <div className="plan-action-stack">
              <div
                ref={(el) => { panelRefs.current.message = el; }}
                className="plan-action-pane plan-action-pane--left"
                data-active={activePanel === "message" ? "true" : "false"}
                aria-hidden={activePanel !== "message" ? true : undefined}
                inert={activePanel !== "message" ? true : undefined}
              >
                <form className="plan-brief-form" onSubmit={handleSubmit} noValidate>
                  <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="contact-honeypot" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  {renderFields(false)}
                  {submitState === "error" ? errorSlot : null}
                  <button type="submit" className="plan-submit-btn" disabled={submitState === "sending"}>
                    {submitState === "sending"
                      ? "Sending brief…"
                      : activePkg.slug === "shorts-pack" && quote.quantity
                        ? `Request ${quote.quantity}-Short pack`
                        : activePkg.msgCta}
                  </button>
                  <p className="plan-trust-note">
                    {msgTrustPrefixSlot}{activePkg.fullPayment ? "Billed after scope" : "50% upfront after scope"}
                  </p>
                </form>
              </div>

              <div
                ref={(el) => { panelRefs.current.call = el; }}
                className="plan-action-pane plan-action-pane--right"
                data-active={activePanel === "call" ? "true" : "false"}
                aria-hidden={activePanel !== "call" ? true : undefined}
                inert={activePanel !== "call" ? true : undefined}
              >
                <div className="plan-book-box">
                  <p className="plan-book-box__status" role="status">
                    <i className="availability-dot" data-availability={availabilityStatus} aria-hidden="true" />
                    <span>{availabilityLabel}{copy.callStatus}</span>
                  </p>
                  <a className="plan-submit-btn" href={bookingUrl.toString()} target="_blank" rel="noopener noreferrer">
                    <span>{copy.bookCall}</span><ActionArrow />
                  </a>
                  {callTrustSlot}
                  <div className="plan-call-details" data-open={callNotesOpen ? "true" : "false"}>
                    <button
                      type="button"
                      className="plan-call-details__toggle"
                      aria-expanded={callNotesOpen}
                      onClick={() => setCallNotesOpen((v) => !v)}
                    >
                      <span>{copy.callDetailsLabel}</span>
                    </button>
                    <div className="plan-call-notes-wrap">
                      <div
                        className="plan-call-details__body"
                        data-open={callNotesOpen ? "true" : "false"}
                        aria-hidden={!callNotesOpen ? true : undefined}
                        inert={!callNotesOpen ? true : undefined}
                      >
                        {renderFields(true)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {receipt ? (
                <div ref={(el) => { panelRefs.current.receipt = el; }} className="plan-action-pane plan-action-pane--right" data-active="true">
                  <div className="plan-receipt" role="status">
                    <span className="contact-sent-mark" aria-hidden="true"><CheckMark className="plan-attached-chip__svg" /></span>
                    <h3>Brief received, {receipt.name.split(/\s+/)[0] || "there"}.</h3>
                    <p><strong>{quote.checkoutName} ({quote.priceFull})</strong> is locked in. Replying to <strong>{receipt.email}</strong> within 6 hours.</p>
                    <div className="plan-receipt__actions">
                      <a className="plan-submit-btn" href={bookingUrl.toString()} target="_blank" rel="noopener noreferrer">
                        <span>{copy.alsoCall}</span><ActionArrow />
                      </a>
                      <button type="button" className="plan-receipt__edit" onClick={() => setReceipt(null)}>Edit brief</button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </aside>

        <div className="plan-summary-details" data-switched={planSwitched ? "true" : undefined}>
          {detailsToggleSlot}
          <div className="plan-details-panel">
            <div className="plan-details-panel__inner">
              <div className="plan-summary__list-wrap">
                <ul key={`l-${activePkg.slug}-${complexity}`} className="plan-summary__list plan-swap">
                  {quote.items.map((item) => (
                    <li key={item}><CheckMark className="plan-summary__check" /><span>{item}</span></li>
                  ))}
                </ul>
              </div>
              <p className="plan-summary__terms">
                {activePkg.fullPayment ? "Billed after scope" : "50% upfront / 50% on delivery"} · {termsSlot}
              </p>
              {footSlot}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
