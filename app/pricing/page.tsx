import type { Metadata } from "next";
import { ActionArrow } from "../ActionArrow";
import { FaqAccordion } from "../FaqAccordion";
import { PageFrame } from "../PageFrame";
import { PricingTrio } from "../PricingTrio";
import { pricingPackages, RATES } from "../pricing-data";
import { compareTables, finderFormats, finderSteps, pricingFaqs, pricingPageSeo, type CompareTableData } from "../pricing-seo";

export const metadata: Metadata = {
  title: pricingPageSeo.title,
  description: pricingPageSeo.description,
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: pricingPageSeo.title,
    description: pricingPageSeo.description,
    siteName: "Sarthak EAI",
    url: "/pricing",
    type: "website",
    images: [{ url: "/og/pricing.png", width: 1200, height: 630, alt: pricingPageSeo.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: pricingPageSeo.title,
    description: pricingPageSeo.description,
    images: ["/og/pricing.png"],
  },
};

function CompareTable({ data }: { data: CompareTableData }) {
  return (
    <table className="pricing-compare__table">
      <thead>
        <tr>
          <th scope="col">Deliverable</th>
          {data.headers.map((col) => (
            <th scope="col" key={col.slug} className={col.featured ? "is-featured" : undefined}>
              <a href={`/pricing/${col.slug}`} className="pricing-compare__col-link">
                {col.featured ? <span className="pricing-live-dot" aria-hidden="true" /> : null}
                <span>{col.name}</span>
              </a>
              <small>{col.sub}</small>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.rows.map(([label, ...cells]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {cells.map((cell, i) => {
              const isFeat = data.headers[i]?.featured;
              const cls = [isFeat ? "is-featured" : "", cell === "-" ? "is-muted" : ""].filter(Boolean).join(" ") || undefined;
              return (
                <td key={`${label}-${i}`} className={cls}>
                  {cell}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function PricingPage() {
  const canonical = "https://sarthakeai.com/pricing";
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
        { "@type": "ListItem", position: 2, name: "Pricing", item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      name: pricingPageSeo.title,
      description: pricingPageSeo.description,
      url: canonical,
      isPartOf: { "@id": "https://sarthakeai.com/#website" },
      about: { "@id": "https://sarthakeai.com/#person" },
      mainEntity: {
        "@type": "OfferCatalog",
        name: "Freelance Video Editing Packages & Retainers",
        itemListElement: pricingPackages.map((pkg, index) => ({
          "@type": "Offer",
          position: index + 1,
          name: pkg.checkoutName,
          description: pkg.role,
          ...(pkg.baseUsd !== null ? { price: String(pkg.baseUsd), priceCurrency: "USD" } : {}),
          url: `https://sarthakeai.com/pricing/${pkg.slug}`,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: pricingFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <PageFrame>
      <section className="standalone-page editorial-subpage pricing-page" id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <PricingTrio
          variant="page"
          finderFormats={finderFormats}
          finderSteps={finderSteps}
          headerSlot={
            <>
              <p className="kicker">Pricing</p>
              <h1 className="pricing-heading pricing-heading--page">Simple, direct rates.</h1>
            </>
          }
          testStripSlot={
            <>
              <span className="pricing-match-badge" aria-hidden="true">Best fit</span>
              <div className="pricing-test-strip__copy">
                <p className="pricing-test-strip__title">
                  <strong>Judge the edit on your own footage.</strong>
                </p>
                <p className="pricing-test-strip__meta">
                  Send raw clips for a finished 60s Short or 2-min YouTube cut in 1 day.
                </p>
              </div>
              <a className="pricing-cta pricing-cta--secondary pricing-test-strip__cta" href="/pricing/test-edit">
                Book ${RATES.testEdit} sample
              </a>
            </>
          }
          workflowNoteSlot={
            <>
              <p className="pricing-workflow-note" data-reveal>
                I cut every video myself - no templates or hand-offs. Custom 2D motion, custom AI visuals, B-roll, and clean audio are included in every plan whenever the edit calls for them.
              </p>
              <div className="pricing-proof-band" aria-label="Track record" data-reveal>
                <div className="pricing-proof-stats">
                  <p className="kicker">Track record</p>
                  <p className="pricing-proof-metrics">
                    <strong>5+ years</strong> · <strong>380+</strong> long-form · <strong>800+</strong> shorts
                  </p>
                </div>
                <p className="pricing-proof-brands">
                  Trusted by Swan Bitcoin, Simply Bitcoin, Roxom, 21st Capital &amp; Zimo Media.
                </p>
              </div>
            </>
          }
          compareSingleHeadSlot={
            <div className="pricing-compare__head">
              <p className="kicker">Plan breakdown</p>
              <h2 id="pricing-compare-title">Compare one-off packages.</h2>
              <p className="pricing-compare__sub">Direct work from raw footage to 4K master. No agency hand-offs.</p>
            </div>
          }
          compareMonthlyHeadSlot={
            <div className="pricing-compare__head">
              <p className="kicker">Plan breakdown</p>
              <h2 id="pricing-compare-title">Compare monthly retainers.</h2>
              <p className="pricing-compare__sub">Direct work from raw footage to 4K master. No agency hand-offs.</p>
            </div>
          }
          compareHintSlot={
            <p className="pricing-compare__hint">
              <span>Swipe to compare all plans</span>
              <ActionArrow direction="right" />
            </p>
          }
          compareSingleSlot={<CompareTable data={compareTables.single} />}
          compareMonthlySlot={<CompareTable data={compareTables.monthly} />}
        />

        <section className="editorial-section pricing-faq-section" id="faq" aria-labelledby="pricing-faq-heading">
          <div className="faq-layout">
            <div className="faq-intro" data-reveal>
              <p className="kicker">FAQs</p>
              <h2 id="pricing-faq-heading">Pricing questions.</h2>
              <p className="faq-intro-note">
                Clear answers on rates, retainers, revisions, and payment terms. Need a custom quote? Email{" "}
                <a className="editorial-inline-link" href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>.
              </p>
            </div>
            <div data-reveal>
              <FaqAccordion items={pricingFaqs} numbered />
            </div>
          </div>
        </section>
      </section>
    </PageFrame>
  );
}
