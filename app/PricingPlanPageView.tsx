import { ActionArrow } from "./ActionArrow";
import { PageFrame } from "./PageFrame";
import { PlanCheckoutView, type CheckoutCopy } from "./PlanCheckoutView";
import { buildPlanStructuredData } from "./pricing-seo";
import type { PackageSlug } from "./pricing-data";

const checkoutCopy: CheckoutCopy = {
  briefPlaceholder: "Share your footage or channel link, style reference, and target deadline…",
  callDetailsLabel: "Add name, email & footage notes (optional)",
  attachedCall: "Pre-filled in your Calendly booking",
  attachedMsg: "Attached to your brief automatically",
  addonsTitle: "Optional add-ons",
  thumbLabel: "Custom YouTube Thumbnail",
  quoted: "Quoted on brief",
  bookCall: "Book a 30-min call",
  alsoCall: "Also book a 30-min call",
  callStatus: " · 30-min video call",
  footageLabel: "Footage link, style & deadline",
  errName: "Enter your name.",
  errEmail: "Enter a valid email.",
  errMsg: "Add your footage link or deadline.",
};

const sampleBySlug: Record<PackageSlug, readonly [string, string]> = {
  "test-edit": ["/work/shorts", "Watch vertical samples"],
  shorts: ["/work/shorts", "Watch 16 short-form samples"],
  "shorts-pack": ["/work/shorts", "Watch 16 short-form samples"],
  "long-form": ["/work/xiaomi-13-pro-review", "Watch long-form sample"],
  retainer: ["/work/xiaomi-13-pro-review", "Watch long-form sample"],
  "brand-motion": ["/work/motion-brand-animation", "Watch 2D motion samples"],
  hybrid: ["/work", "Browse full portfolio"],
};

export function PricingPlanPageView({ slug }: { slug: PackageSlug }) {
  const structuredData = buildPlanStructuredData(slug);
  const [sampleHref, sampleLabel] = sampleBySlug[slug];
  return (
    <PageFrame>
      <section className="standalone-page plan-detail-page" id="top" data-page-intro>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <PlanCheckoutView
          initialSlug={slug}
          backSlot={
            <a className="plan-back" href="/pricing">
              <ActionArrow direction="left" />
              <span>Back to pricing</span>
            </a>
          }
          detailsToggleSlot={
            <>
              <input id="plan-details-toggle" className="plan-details-input" type="checkbox" />
              <label htmlFor="plan-details-toggle" className="plan-details-trigger">
                <span>What&apos;s included, payment &amp; samples</span>
                <svg className="plan-details-chev" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </label>
            </>
          }
          termsSlot="Wise, PayPal, Bank, Upwork, Bitcoin/USDC · 4K MP4"
          footSlot={
            <div className="plan-sample-row">
              <a className="plan-sample-link" href={sampleHref}>
                <span>{sampleLabel}</span>
                <ActionArrow direction="right" />
              </a>
            </div>
          }
          errorSlot={
            <p className="plan-field__error" role="alert">
              Couldn&apos;t send right now. Please try again or email <a href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>.
            </p>
          }
          callTrustSlot={
            <p className="plan-trust-note">
              <strong>Free call · No payment today</strong> · Plan pre-filled automatically
            </p>
          }
          msgTrustPrefixSlot={
            <>
              <strong>No payment today</strong> · Reply within 6 hours ·{" "}
            </>
          }
          copy={checkoutCopy}
        />
      </section>
    </PageFrame>
  );
}
