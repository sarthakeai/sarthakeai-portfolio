import { ActionArrow } from "./ActionArrow";
import { CaseStudyMedia } from "./CaseStudyMedia";
import { ConnectButton } from "./ConnectButton";
import { FaqAccordion } from "./FaqAccordion";
import { PageFrame } from "./PageFrame";
import { RATES } from "./pricing-data";
import { getGuidesForService } from "./guides-data";
import { getServiceCaseStudies, getServiceMedia, type ServiceOffering } from "./services-data";

export function ServicePageView({ service }: { service: ServiceOffering }) {
  const canonical = `https://sarthakeai.com/services/${service.slug}`;
  const media = getServiceMedia(service);
  const relatedStudies = getServiceCaseStudies(service);
  const relatedGuides = getGuidesForService(service.slug);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
        { "@type": "ListItem", position: 2, name: "Services", item: "https://sarthakeai.com/services" },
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
      provider: { "@id": "https://sarthakeai.com/#person" },
      areaServed: "Worldwide",
      audience: { "@type": "Audience", audienceType: "Brands, founders, podcasts, and YouTube creators" },
      offers: {
        "@type": "Offer",
        price: String(service.startingUsd),
        priceCurrency: "USD",
        url: `https://sarthakeai.com/pricing/${service.pricingSlug}`,
      },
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

        <nav className="service-cross-nav" aria-label="Related guides and pricing" data-reveal>
          <p className="project-label">Pricing &amp; related guides</p>
          <div className="service-study-links">
            <a className="service-pill-link" href={`/pricing/${service.pricingSlug}`}>
              <span>{service.pricingLabel}</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            <a className="service-pill-link" href="/pricing/test-edit">
              <span>Start a ${RATES.testEdit} test edit</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            {relatedGuides.map((guide) => (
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
