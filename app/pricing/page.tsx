import type { Metadata } from "next";
import { ActionArrow } from "../ActionArrow";
import { FaqAccordion } from "../FaqAccordion";
import { PageBreadcrumb } from "../PageBreadcrumb";
import { PageFrame } from "../PageFrame";
import { PricingTrio } from "../PricingTrio";
import { RATES } from "../pricing-data";
import { compareTables, finderFormats, finderSteps, pricingFaqs, pricingPageSeo, type CompareTableData } from "../pricing-seo";
import { buildUnitPriceOffer, PERSON_ID, SITE_URL, WEBSITE_ID } from "../schema-entities";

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
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": PERSON_ID },
      mainEntity: {
        "@type": "OfferCatalog",
        name: "Sarthak EAI Transparent Video Editing Pricing",
        itemListElement: [
          buildUnitPriceOffer({
            position: 1,
            name: "Video Editor Paid Test Edit",
            description: "1 vertical Short (60s) or 2-min YouTube cut, 1-day delivery, 1 revision, 1080p/4K MP4.",
            url: `${SITE_URL}/pricing/test-edit`,
            price: RATES.testEdit,
            unitText: "sample",
          }),
          buildUnitPriceOffer({
            position: 2,
            name: "Vertical Short-Form Edit (Shorts, Reels & X)",
            description: "Human-edited 60-90s vertical 9:16 edit with hook pacing, captions, SFX & 2D accents. 1-day delivery, 2 revisions. $54/clip at 5+ clips.",
            url: `${SITE_URL}/services/short-form-video-editing`,
            price: RATES.shortSingle,
            unitText: "video",
          }),
          {
            "@type": "AggregateOffer",
            position: 3,
            name: "YouTube & Podcast Long-Form Edit",
            description: "Standard talking-head/interview ($300) or Complex motion-heavy breakdown ($450). 2-3 day delivery, 2 revisions, 4K MP4.",
            url: `${SITE_URL}/services/youtube-video-editing`,
            lowPrice: String(RATES.longStandard),
            highPrice: String(RATES.longComplex),
            priceCurrency: "USD",
            offerCount: 2,
            availability: "https://schema.org/InStock",
          },
          buildUnitPriceOffer({
            position: 4,
            name: "Custom 2D Motion & Brand Launch Video",
            description: "Presenter-led company intros, product launches, explainer diagrams, and logo animation. 2-4 day delivery, 2 revisions, 4K MP4.",
            url: `${SITE_URL}/services/motion-brand-animation`,
            price: RATES.brandMotionPerMin,
            unitText: "minute",
          }),
          buildUnitPriceOffer({
            position: 5,
            name: "12-Short Monthly Pack (-10%)",
            description: "12 vertical Shorts, Reels & X clips per month at $54/clip ($648/mo) with unified brand kit and 1-day turnaround.",
            url: `${SITE_URL}/pricing`,
            price: RATES.shortMonthly * 12,
            unitText: "month",
            billingDuration: "P1M",
          }),
          buildUnitPriceOffer({
            position: 6,
            name: "4-Video Monthly Retainer - Standard (-10%)",
            description: "4 standard YouTube or podcast episodes per month ($270/ep), reserved weekly slots, Frame.io/Slack review loop.",
            url: `${SITE_URL}/pricing/retainer`,
            price: RATES.retainerStandard * 4,
            unitText: "month",
            billingDuration: "P1M",
          }),
          buildUnitPriceOffer({
            position: 7,
            name: "4-Video Monthly Retainer - Complex Motion (-10%)",
            description: "4 complex motion-heavy YouTube or podcast episodes per month ($405/ep), reserved weekly slots, 4K MP4.",
            url: `${SITE_URL}/pricing/retainer`,
            price: RATES.retainerComplex * 4,
            unitText: "month",
            billingDuration: "P1M",
          }),
        ],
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
              <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Pricing" }]} />
              <p className="kicker">Pricing</p>
              <h1 className="pricing-heading pricing-heading--page">Simple, direct rates.</h1>
            </>
          }
          gridHeadingSlot={<h2 className="pricing-grid-heading">One-off &amp; monthly editing packages</h2>}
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

        <section className="pricing-ssr-overview" aria-labelledby="pricing-ssr-overview-title" data-reveal>
          <div className="pricing-compare__head">
            <p className="kicker">Direct rates</p>
            <h2 id="pricing-ssr-overview-title">Monthly retainers &amp; single rates at a glance.</h2>
            <p className="pricing-compare__sub">
              I edit every video myself in Premiere Pro and After Effects. Payable via Wise, PayPal, bank transfer, Upwork, Bitcoin (BTC), or USDC.
            </p>
          </div>
          <div className="pricing-ssr-overview__table-wrap">
            <table className="pricing-ssr-overview__table">
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  <th scope="col">Rate</th>
                  <th scope="col">Turnaround</th>
                  <th scope="col">What&apos;s included</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row"><a className="editorial-inline-link" href="/pricing/test-edit">Paid Test Edit</a></th>
                  <td>$50 flat</td>
                  <td>1 day</td>
                  <td>1 vertical Short (60s) or 2-min YouTube cut with 1 revision</td>
                </tr>
                <tr>
                  <th scope="row"><a className="editorial-inline-link" href="/services/short-form-video-editing">Shorts, Reels &amp; X</a></th>
                  <td>$60/clip ($54/clip monthly, $648/mo for 12)</td>
                  <td>1 day</td>
                  <td>Human-edited 9:16 clips with captions, light 2D motion &amp; SFX</td>
                </tr>
                <tr>
                  <th scope="row"><a className="editorial-inline-link" href="/services/youtube-video-editing">YouTube</a> &amp; <a className="editorial-inline-link" href="/services/podcast-video-editing">podcast editing</a></th>
                  <td>$300 Standard / $450 Complex</td>
                  <td>2-3 days</td>
                  <td>8-20 min YouTube or up to 45 min interview, multi-cam, clean audio</td>
                </tr>
                <tr>
                  <th scope="row"><a className="editorial-inline-link" href="/services/motion-brand-animation">Brand &amp; 2D motion</a></th>
                  <td>$400/finished min ($360/min retainer)</td>
                  <td>2-4 days</td>
                  <td>Company intros, launch edits, financial diagrams &amp; logo animations</td>
                </tr>
                <tr>
                  <th scope="row"><a className="editorial-inline-link" href="/pricing/retainer">Monthly Retainer</a></th>
                  <td>$1,080/mo Standard / $1,620/mo Complex (-10%)</td>
                  <td>2 days / reserved slot</td>
                  <td>4 episodes/mo, reusable channel kit, Frame.io &amp; Slack review loop</td>
                </tr>
                <tr>
                  <th scope="row">Full-Channel Hybrid</th>
                  <td>From $972/mo (-10%)</td>
                  <td>Priority weekly</td>
                  <td>Custom monthly mix of long-form, Shorts &amp; 2D motion (base: 2 episodes + 8 Shorts)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="pricing-ssr-links">
            <a className="editorial-inline-link" href="/tools/editing-cost-calculator">Estimate your budget</a>
            <span aria-hidden="true">·</span>
            <a className="editorial-inline-link" href="/pricing/test-edit">Start a $50 test edit</a>
            <span aria-hidden="true">·</span>
            <a className="editorial-inline-link" href="/pricing/retainer">Explore monthly retainers</a>
            <span aria-hidden="true">·</span>
            <a className="editorial-inline-link" href="/services/bitcoin-crypto-video-editing">Bitcoin &amp; fintech editing</a>
          </p>
        </section>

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
