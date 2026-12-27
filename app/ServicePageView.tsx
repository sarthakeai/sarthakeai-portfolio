import { ActionArrow } from "./ActionArrow";
import { CaseStudyMedia } from "./CaseStudyMedia";
import { ConnectButton } from "./ConnectButton";
import { FaqAccordion } from "./FaqAccordion";
import { PageBreadcrumb } from "./PageBreadcrumb";
import { PageFrame } from "./PageFrame";
import { RATES } from "./pricing-data";
import { getGuidesForService } from "./guides-data";
import { renderRichInline } from "./rich-inline";
import { buildUnitPriceOffer, PAYMENT_ACCEPTED, PERSON_ID, SITE_URL } from "./schema-entities";
import { getServiceCaseStudies, getServiceMedia, type ServiceOffering } from "./services-data";

const relatedServicesBySlug: Record<string, readonly { href: string; label: string }[]> = {
  "bitcoin-crypto-video-editing": [
    { href: "/services/podcast-video-editing", label: "Bitcoin podcast editing" },
    { href: "/services/short-form-video-editing", label: "daily X & Shorts clipping" },
    { href: "/services/motion-brand-animation", label: "2D brand motion graphics" },
    { href: "/services/youtube-video-editing", label: "YouTube retention editing" },
    { href: "/services/video-editor-india", label: "hire a video editor from India" },
    { href: "/pricing/retainer", label: "monthly retainer plans" },
    { href: "/guides/opus-clip-vs-human-editor", label: "Opus Clip vs human editor" },
    { href: "/guides/repurpose-bitcoin-podcast-into-shorts", label: "human podcast clipping playbook" },
  ],
  "youtube-video-editing": [
    { href: "/services/tech-saas-youtube-editor", label: "tech & B2B SaaS YouTube editor" },
    { href: "/services/podcast-video-editing", label: "podcast & interview editing" },
    { href: "/services/short-form-video-editing", label: "short-form vertical cutdowns" },
    { href: "/services/motion-brand-animation", label: "custom 2D motion graphics" },
    { href: "/services/video-editor-india", label: "overnight IST turnaround" },
    { href: "/pricing/retainer", label: "4-video monthly retainer ($1,080/mo)" },
    { href: "/guides/how-to-hire-a-youtube-video-editor", label: "how to hire a YouTube video editor" },
  ],
  "short-form-video-editing": [
    { href: "/services/podcast-video-editing", label: "long-form podcast clipping" },
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech X clips" },
    { href: "/guides/opus-clip-vs-human-editor", label: "Opus Clip vs human editor" },
    { href: "/guides/repurpose-bitcoin-podcast-into-shorts", label: "human podcast clipping playbook" },
  ],
  "podcast-video-editing": [
    { href: "/services/youtube-video-editing", label: "full YouTube episode editing" },
    { href: "/services/short-form-video-editing", label: "vertical clip repurposing" },
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech shows" },
    { href: "/pricing/retainer", label: "monthly podcast retainer" },
    { href: "/guides/opus-clip-vs-human-editor", label: "Opus Clip vs human editor" },
    { href: "/guides/repurpose-bitcoin-podcast-into-shorts", label: "human podcast clipping vs AI auto-clippers" },
  ],
  "motion-brand-animation": [
    { href: "/services/tech-saas-youtube-editor", label: "tech & B2B SaaS YouTube editor" },
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech brand videos" },
    { href: "/services/youtube-video-editing", label: "YouTube explainer edits" },
  ],
  "tech-saas-youtube-editor": [
    { href: "/services/youtube-video-editing", label: "YouTube retention video editing" },
    { href: "/services/motion-brand-animation", label: "custom 2D motion graphics" },
    { href: "/services/short-form-video-editing", label: "short-form video editing" },
    { href: "/tools/editing-cost-calculator", label: "editing cost calculator" },
    { href: "/pricing/retainer", label: "monthly retainer terms" },
    { href: "/work/xiaomi-13-pro-review", label: "Xiaomi 13 Pro review case study" },
    { href: "/work/21st-capital-introduction", label: "21st Capital intro case study" },
  ],
};

function buildServiceOffer(service: ServiceOffering) {
  if (service.slug === "bitcoin-crypto-video-editing") {
    return {
      "@type": "AggregateOffer",
      lowPrice: String(RATES.testEdit),
      highPrice: String(RATES.retainerComplex * 4),
      priceCurrency: "USD",
      offerCount: 5,
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/pricing`,
    };
  }
  if (service.slug === "youtube-video-editing" || service.slug === "podcast-video-editing") {
    return {
      "@type": "AggregateOffer",
      lowPrice: String(RATES.longStandard),
      highPrice: String(RATES.longComplex),
      priceCurrency: "USD",
      offerCount: 2,
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/pricing`,
    };
  }
  if (service.slug === "motion-brand-animation") {
    return buildUnitPriceOffer({
      name: service.title,
      url: `${SITE_URL}/pricing/brand-motion`,
      price: RATES.brandMotionPerMin,
      unitText: "minute",
    });
  }
  return buildUnitPriceOffer({
    name: service.title,
    url: `${SITE_URL}/pricing/shorts`,
    price: RATES.shortSingle,
    unitText: "video",
  });
}

function buildServiceCatalog(service: ServiceOffering) {
  if (service.slug === "tech-saas-youtube-editor") {
    return {
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Tech & B2B SaaS Video Editing Pricing",
        itemListElement: [
          buildUnitPriceOffer({ name: "Paid Test Edit", url: `${SITE_URL}/pricing/test-edit`, price: RATES.testEdit, unitText: "sample" }),
          buildUnitPriceOffer({ name: "Standard YouTube & SaaS Demo Edit", url: `${SITE_URL}/pricing`, price: RATES.longStandard, unitText: "video" }),
          buildUnitPriceOffer({ name: "Complex Motion-Heavy Tech YouTube Edit", url: `${SITE_URL}/pricing`, price: RATES.longComplex, unitText: "video" }),
          buildUnitPriceOffer({ name: "Custom 2D Motion & Product Launch Video", url: `${SITE_URL}/services/motion-brand-animation`, price: RATES.brandMotionPerMin, unitText: "minute" }),
          buildUnitPriceOffer({ name: "Monthly Standard YouTube Retainer (4 videos, -10%)", url: `${SITE_URL}/pricing/retainer`, price: RATES.retainerStandard * 4, unitText: "month", billingDuration: "P1M" }),
          buildUnitPriceOffer({ name: "Monthly Complex YouTube Retainer (4 videos, -10%)", url: `${SITE_URL}/pricing/retainer`, price: RATES.retainerComplex * 4, unitText: "month", billingDuration: "P1M" }),
        ],
      },
    };
  }
  return { offers: buildServiceOffer(service) };
}

export function ServicePageView({ service }: { service: ServiceOffering }) {
  const canonical = `https://sarthakeai.com/services/${service.slug}`;
  const media = getServiceMedia(service);
  const relatedStudies = getServiceCaseStudies(service);
  const relatedGuides = getGuidesForService(service.slug);
  const relatedServices = relatedServicesBySlug[service.slug] ?? [];

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
        { "@type": "ListItem", position: 3, name: service.title, item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: service.title,
      serviceType: service.navLabel,
      description: service.seoDescription,
      url: canonical,
      provider: { "@id": PERSON_ID },
      areaServed: "Worldwide",
      audience: { "@type": "Audience", audienceType: service.audienceType ?? "Brands, founders, podcasts, and YouTube creators" },
      paymentAccepted: PAYMENT_ACCEPTED,
      ...buildServiceCatalog(service),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <PageFrame>
      <article className="standalone-page editorial-subpage service-detail-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

        <PageBreadcrumb
          items={[
            { name: "Home", href: "/" },
            { name: "Services", href: "/services" },
            { name: service.navLabel },
          ]}
        />

        <a className="plan-back" href="/services" data-page-intro>
          <ActionArrow direction="left" />
          <span>All services</span>
        </a>

        <header className="standalone-page-header service-hero-header" data-page-intro>
          <div className="service-hero-copy">
            <p className="kicker">{service.eyebrow} · {service.startingPriceLabel}</p>
            <h1>{service.title}</h1>
            <p className="service-hero-summary">{service.heroSummary}</p>
            <div className="service-hero-actions">
              <ConnectButton className="hero-connect" />
              <a className="button button-secondary" href={`/pricing/${service.pricingSlug}`}>
                {service.pricingLabel} <span aria-hidden="true"><ActionArrow /></span>
              </a>
            </div>
          </div>
        </header>

        {media.length > 0 ? (
          <section className="editorial-section" id="service-work" aria-labelledby="service-work-heading">
            <div className="editorial-section-head" data-page-intro="body" data-reveal>
              <div>
                <p className="kicker">Recent work</p>
                <h2 id="service-work-heading">Selected {service.navLabel.toLowerCase()} examples.</h2>
              </div>
            </div>
            <div data-reveal>
              <CaseStudyMedia
                media={media}
                projectTitle={service.title}
                portrait={Boolean(service.portraitShowcase)}
                showCenterPlay={Boolean(service.portraitShowcase)}
              />
            </div>
            {relatedStudies.length > 0 ? (
              <div className="service-related-studies" data-reveal>
                <p className="project-label">Full case studies</p>
                <div className="service-study-links">
                  {relatedStudies.map(({ study, href }) => (
                    <a key={study.slug} className="service-pill-link" href={href}>
                      <span>{study.title}</span>
                      <span aria-hidden="true"><ActionArrow /></span>
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <section className="editorial-section editorial-two-col" aria-labelledby="service-scope-heading" data-reveal>
          <div className="editorial-col">
            <p className="kicker">Deliverables</p>
            <h2 id="service-scope-heading">What’s included in every edit.</h2>
            <ul className="editorial-bullet-list">
              {service.deliverables.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="editorial-col editorial-col-divided">
            <p className="kicker">Best fit</p>
            <h2>Who this service is built for.</h2>
            <ul className="editorial-bullet-list">
              {service.idealFor.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="service-craft-note">{service.craftNote}</p>
          </div>
        </section>

        {service.extraSections?.map((section) => (
          <section className="editorial-section service-extra-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`} data-reveal>
            {section.kicker ? <p className="kicker">{section.kicker}</p> : null}
            <h2 id={`${section.id}-heading`}>{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p className="service-extra-prose" key={paragraph}>{renderRichInline(paragraph)}</p>
            ))}
            {section.bullets ? (
              <ul className="editorial-bullet-list service-extra-list">
                {section.bullets.map((item) => <li key={item}>{renderRichInline(item)}</li>)}
              </ul>
            ) : null}
            {section.orderedList ? (
              <ol className="plan-editorial__ordered service-extra-list">
                {section.orderedList.map((item) => <li key={item}>{renderRichInline(item)}</li>)}
              </ol>
            ) : null}
            {section.table ? (
              <div className="guide-table-wrap">
                <table className="guide-table">
                  <thead>
                    <tr>
                      {section.table.headers.map((header) => <th key={header} scope="col">{header}</th>)}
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
              </div>
            ) : null}
            {section.afterParagraphs?.map((paragraph) => (
              <p className="service-extra-prose" key={paragraph}>{renderRichInline(paragraph)}</p>
            ))}
          </section>
        ))}

        <section className="editorial-section" aria-labelledby="service-process-heading" data-reveal>
          <div className="editorial-section-head">
            <div>
              <p className="kicker">Workflow</p>
              <h2 id="service-process-heading">Simple remote process, built for speed.</h2>
            </div>
          </div>
          <div className="workflow-rail">
            {service.workflow.map((item, idx) => (
              <div key={item.step} className="workflow-col">
                <p className="project-meta-line workflow-col-meta">
                  <span className="project-number">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="project-category">{item.step.replace(/^\d+\s*·\s*/, "")}</span>
                </p>
                <p className="workflow-col-body">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="editorial-section" aria-labelledby="service-faq-heading" data-reveal>
          <div className="faq-layout">
            <div className="faq-intro">
              <p className="kicker">FAQs</p>
              <h2 id="service-faq-heading">Common questions.</h2>
              <p className="faq-intro-note">
                Answers on {service.navLabel.toLowerCase()}, turnaround, and workflow.
              </p>
            </div>
            <FaqAccordion items={service.faqs} numbered />
          </div>
        </section>

        <nav className="service-cross-nav" aria-label="Related services, pricing, and guides" data-reveal>
          <p className="project-label">Related services, pricing &amp; guides</p>
          <div className="service-study-links">
            {relatedServices.map((item) => (
              <a key={`${item.href}-${item.label}`} className="service-pill-link" href={item.href}>
                <span>{item.label}</span>
                <span aria-hidden="true"><ActionArrow /></span>
              </a>
            ))}
            <a className="service-pill-link" href={`/pricing/${service.pricingSlug}`}>
              <span>{service.pricingLabel}</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            <a className="service-pill-link" href="/pricing/test-edit">
              <span>Start a ${RATES.testEdit} test edit</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            {relatedGuides.filter((guide) => !relatedServices.some((item) => item.href === `/guides/${guide.slug}`)).map((guide) => (
              <a key={guide.slug} className="service-pill-link" href={`/guides/${guide.slug}`}>
                <span>{guide.shortTitle}</span>
                <span aria-hidden="true"><ActionArrow /></span>
              </a>
            ))}
          </div>
        </nav>

        <section className="editorial-cta-rail" aria-labelledby="service-cta-heading" data-reveal>
          <div className="editorial-cta-copy">
            <p className="kicker">Start a project</p>
            <h2 id="service-cta-heading">Ready to work together?</h2>
            <p>
              Book a free 30-minute discovery call, start with a{" "}
              <a className="editorial-inline-link" href="/pricing/test-edit">${RATES.testEdit} paid test edit</a>, or email{" "}
              <a className="editorial-inline-link" href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>.
            </p>
          </div>
          <div className="editorial-cta-action">
            <ConnectButton className="contact-connect" />
          </div>
        </section>
      </article>
    </PageFrame>
  );
}
