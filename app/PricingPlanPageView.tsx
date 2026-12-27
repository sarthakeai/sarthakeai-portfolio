import { ActionArrow } from "./ActionArrow";
import { PageBreadcrumb } from "./PageBreadcrumb";
import { PageFrame } from "./PageFrame";
import { PlanCheckoutView, type CheckoutCopy } from "./PlanCheckoutView";
import { findPricingPackage, type PackageSlug } from "./pricing-data";
import { getPlanEditorial } from "./pricing-plan-editorial";
import { buildPlanStructuredData } from "./pricing-seo";
import { renderRichInline } from "./rich-inline";
import { SsrFaqList } from "./SsrFaqList";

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
  const editorial = getPlanEditorial(slug);
  const baseStructuredData = buildPlanStructuredData(slug);
  const structuredData = editorial
    ? [
        ...baseStructuredData,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: editorial.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        },
      ]
    : baseStructuredData;
  const pkg = findPricingPackage(slug);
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
          breadcrumbSlot={
            <PageBreadcrumb
              items={[
                { name: "Home", href: "/" },
                { name: "Pricing", href: "/pricing" },
                { name: pkg?.name ?? slug },
              ]}
            />
          }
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
        {editorial ? (
          <div className="plan-editorial" aria-label={`${pkg?.name ?? slug} details`}>
            <section className="plan-editorial__intro">
              {editorial.introParagraphs.map((paragraph) => (
                <p key={paragraph}>{renderRichInline(paragraph)}</p>
              ))}
            </section>
            {editorial.sections.map((section) => (
              <section key={section.id} id={section.id} className="plan-editorial__section">
                {section.kicker ? <p className="kicker">{section.kicker}</p> : null}
                <h2>{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{renderRichInline(paragraph)}</p>
                ))}
                {section.orderedList ? (
                  <ol className="plan-editorial__ordered">
                    {section.orderedList.map((item) => (
                      <li key={item}>{renderRichInline(item)}</li>
                    ))}
                  </ol>
                ) : null}
                {section.bullets ? (
                  <ul className="editorial-bullet-list plan-editorial__bullets">
                    {section.bullets.map((item) => (
                      <li key={item}>{renderRichInline(item)}</li>
                    ))}
                  </ul>
                ) : null}
                {section.table ? (
                  <div className="guide-table-wrap">
                    <table className="guide-table">
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header} scope="col">{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((cell, cellIndex) => (
                              cellIndex === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={`${row[0]}-${cellIndex}`}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {section.table.footnote ? (
                      <p className="plan-editorial__footnote">{section.table.footnote}</p>
                    ) : null}
                  </div>
                ) : null}
                {section.codeBlock ? (
                  <div className="plan-brief-template">
                    <p className="project-label">{section.codeBlock.label}</p>
                    <pre><code>{section.codeBlock.content}</code></pre>
                  </div>
                ) : null}
              </section>
            ))}
            <section className="plan-editorial__section plan-editorial__faq" id="faq" aria-labelledby="plan-faq-heading">
              <div className="faq-layout">
                <div className="faq-intro">
                  <p className="kicker">FAQs</p>
                  <h2 id="plan-faq-heading">{editorial.faqHeading}</h2>
                  <p className="faq-intro-note">{editorial.faqNote}</p>
                </div>
                <SsrFaqList items={editorial.faqs} />
              </div>
            </section>
          </div>
        ) : null}
      </section>
    </PageFrame>
  );
}
