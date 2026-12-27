import type { Metadata } from "next";
import { ActionArrow } from "../ActionArrow";
import { ConnectButton } from "../ConnectButton";
import { guideArticles } from "../guides-data";
import { PageBreadcrumb } from "../PageBreadcrumb";
import { PageFrame } from "../PageFrame";
import { RATES } from "../pricing-data";
import { buildUnitPriceOffer, PAYMENT_ACCEPTED, PERSON_ID, SITE_URL, WEBSITE_ID } from "../schema-entities";
import { serviceOfferings } from "../services-data";

const title = "Video Editing Services: YouTube & Brands | Sarthak EAI";
const description = "Remote video editing by Sarthak Sharma across Bitcoin/fintech, YouTube, Shorts, podcasts & 2D motion. Direct rates from $50 test edit to retainers.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/services" },
  openGraph: { title, description, siteName: "Sarthak EAI", url: "/services", type: "website", images: [{ url: "/og/services.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og/services.png"] },
};

export default function ServicesPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
        { "@type": "ListItem", position: 2, name: "Services", item: "https://sarthakeai.com/services" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://sarthakeai.com/services#collection",
      name: title,
      description,
      url: "https://sarthakeai.com/services",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": PERSON_ID },
      mainEntity: {
        "@type": "OfferCatalog",
        name: "Video Editing Services by Sarthak Sharma (Sarthak EAI)",
        itemListElement: serviceOfferings.map((service, index) => ({
          ...buildUnitPriceOffer({
            position: index + 1,
            name: service.title,
            description: service.seoDescription,
            url: `${SITE_URL}/services/${service.slug}`,
            price: service.slug === "bitcoin-crypto-video-editing" ? RATES.testEdit : service.startingUsd,
            unitText:
              service.slug === "motion-brand-animation"
                ? "minute"
                : service.slug === "bitcoin-crypto-video-editing"
                  ? "sample"
                  : "video",
          }),
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.seoDescription,
            url: `${SITE_URL}/services/${service.slug}`,
            paymentAccepted: PAYMENT_ACCEPTED,
          },
        })),
      },
    },
  ];

  return (
    <PageFrame>
      <section className="standalone-page editorial-subpage services-index-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

        <header className="standalone-page-header service-hero-header" data-page-intro>
          <div className="service-hero-copy">
            <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Services" }]} />
            <p className="kicker">Services</p>
            <h1>Editing built for brands &amp; creators.</h1>
            <p className="service-hero-summary">
              Based in New Delhi, India, I partner remotely with founders, Bitcoin &amp; fintech companies, podcasts, and YouTube creators worldwide - pairing human creative taste with 2D motion, original visuals, and clean sound.
            </p>
            <div className="service-hero-actions">
              <ConnectButton className="hero-connect" />
              <a className="button button-secondary" href="/pricing">
                View pricing <span aria-hidden="true"><ActionArrow /></span>
              </a>
            </div>
          </div>
        </header>

        <section className="editorial-section" aria-labelledby="services-catalogue-heading">
          <div className="editorial-section-head" data-page-intro="body" data-reveal>
            <div>
              <p className="kicker">What I edit</p>
              <h2 id="services-catalogue-heading">Six formats. One consistent look.</h2>
            </div>
            <p className="editorial-section-aside">
              I edit every video myself. I use AI tools to build custom visuals, 2D graphics, and B-roll when a shot needs it - no templates, no outsourcing.
            </p>
          </div>

          <div className="service-index-list">
            {serviceOfferings.map((service, index) => (
              <article
                key={service.slug}
                className={index === 0 ? "service-index-row is-featured" : "service-index-row"}
              >
                <div className="service-index-meta" data-reveal>
                  <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
                  <p className="service-index-eyebrow">{service.eyebrow}</p>
                  <p className="service-index-price">{service.startingPriceLabel}</p>
                </div>

                <div className="service-index-main" data-reveal>
                  <h3>
                    <a href={`/services/${service.slug}`}>{service.title}</a>
                  </h3>
                  <p className="service-index-desc">{service.heroSummary}</p>
                  <ul className="case-study-roles service-index-tags">
                    {service.tags.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>

                <div className="service-index-action" data-reveal>
                  <a className="service-row-link" href={`/services/${service.slug}`} aria-label={`Explore ${service.title}`}>
                    <span>View details</span>
                    <i aria-hidden="true"><ActionArrow /></i>
                  </a>
                  <a className="service-row-sublink" href={`/pricing/${service.pricingSlug}`}>
                    <span>See pricing</span>
                    <ActionArrow direction="right" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="editorial-section" aria-labelledby="services-guides-heading" data-reveal>
          <div className="editorial-section-head">
            <div>
              <p className="kicker">Remote &amp; guides</p>
              <h2 id="services-guides-heading">Practical playbooks before you hire.</h2>
            </div>
            <a className="about-story-trigger" href="/guides">
              Read all guides <span aria-hidden="true"><ActionArrow /></span>
            </a>
          </div>
          <div className="service-study-links">
            <a className="service-pill-link" href="/services/video-editor-india">
              <span>India &amp; Global Remote (IST)</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            {guideArticles.map((guide) => (
              <a key={guide.slug} className="service-pill-link" href={`/guides/${guide.slug}`}>
                <span>{guide.shortTitle}</span>
                <span aria-hidden="true"><ActionArrow /></span>
              </a>
            ))}
          </div>
        </section>

        <section className="editorial-cta-rail" aria-labelledby="services-cta-heading" data-reveal>
          <div className="editorial-cta-copy">
            <p className="kicker">Book a call</p>
            <h2 id="services-cta-heading">Not sure which setup fits your channel or brand?</h2>
            <p>
              Book a free 30-minute call, start with a{" "}
              <a className="editorial-inline-link" href="/pricing/test-edit">${RATES.testEdit} paid test edit</a>, explore{" "}
              <a className="editorial-inline-link" href="/pricing/retainer">monthly retainers</a>, or email{" "}
              <a className="editorial-inline-link" href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>.
            </p>
          </div>
          <div className="editorial-cta-action">
            <ConnectButton className="contact-connect" />
          </div>
        </section>
      </section>
    </PageFrame>
  );
}
