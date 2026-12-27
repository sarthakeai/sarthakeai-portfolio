/* eslint-disable @next/next/no-img-element -- This site ships hand-optimized responsive image assets without the Next image runtime. */

import { ActionArrow } from "./ActionArrow";
import { ConnectButton } from "./ConnectButton";
import { AboutStoryExperience } from "./AboutStoryExperience";
import { CalendarBlank } from "@phosphor-icons/react/dist/ssr/CalendarBlank";
import { ChatText } from "@phosphor-icons/react/dist/ssr/ChatText";
import { ClientTestimonials } from "./ClientTestimonials";
import { ClientLogoMarquee } from "./ClientLogoMarquee";
import { ContactForm } from "./ContactForm";
import { CopyEmailButton } from "./CopyEmailButton";
import { HeroTimeline } from "./HeroTimeline";
import { HomepageFaq } from "./HomepageFaq";
import { ImageWithFallback } from "./ImageWithFallback";
import { PageFrame } from "./PageFrame";
import { PortfolioGrid } from "./PortfolioGrid";
import { PricingTrio } from "./PricingTrio";
import { YouTubeShowcase } from "./YouTubeShowcase";
import { loadYouTubeShowcaseData } from "./api/youtube-latest/route";
import { homepageAboutIntro } from "./about-content";
import { homepageFaqs } from "./faq-data";
import { clients, stats } from "./portfolio-data";
import { RATES } from "./pricing-data";
import { finderFormats, finderSteps } from "./pricing-seo";
import { buildOrganizationSchema, PAYMENT_ACCEPTED, PERSON_ID, PERSON_IMAGE_URL, SITE_URL, VERIFIED_SAME_AS, WEBSITE_ID } from "./schema-entities";
import { serviceOfferings } from "./services-data";

function ClientLogoSet({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className="client-logo-set" aria-hidden={duplicate ? true : undefined}>
      {clients.map((client) => {
        const artwork = (src: string) => (
          <ImageWithFallback
            src={src}
            alt={duplicate ? "" : client.name}
            width={client.width}
            height={client.height}
            loading="eager"
            decoding="async"
            draggable={false}
            data-logo-size={client.size ?? "standard"}
            data-logo-presence={client.presence ?? "balanced"}
            fallback={<span className="client-logo-name" dir="auto">{client.name}</span>}
          />
        );

        const logo = client.darkLogo ? (
          <>
            <span className="client-logo-variant" data-logo-theme="light">{artwork(client.logo)}</span>
            <span className="client-logo-variant" data-logo-theme="dark">{artwork(client.darkLogo)}</span>
          </>
        ) : artwork(client.logo);

        if (duplicate || !client.url) return <span key={client.name}>{logo}</span>;
        return <a key={client.name} href={client.url} target="_blank" rel="noopener noreferrer" aria-label={`${client.name}, opens in a new tab`}>{logo}</a>;
      })}
    </div>
  );
}

export default async function Home() {
  const { data: youtubeShowcaseData } = await loadYouTubeShowcaseData();
  const structuredData = [
    buildOrganizationSchema(),
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "Sarthak EAI",
      alternateName: ["sarthakeai", "sarthakeai.com"],
      url: `${SITE_URL}/`,
      publisher: { "@id": PERSON_ID },
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: "Sarthak Sharma (Sarthak EAI) - Freelance Video Editor Portfolio",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Sarthak Sharma",
      alternateName: "Sarthak EAI",
      url: `${SITE_URL}/`,
      description: "Freelance video editor and tech YouTube creator in New Delhi, India, working remotely with Bitcoin/fintech brands, podcasts, and creators worldwide.",
      disambiguatingDescription: "Freelance video editor behind sarthakeai.com (Sarthak EAI) in New Delhi, India - known for editing for Swan Bitcoin, Simply Bitcoin, Roxom, 21st Capital, Bitcoin Treasuries, BTC Sessions, and Zimo Media. Distinct from other editors named Sarthak Sharma.",
      image: PERSON_IMAGE_URL,
      jobTitle: "Freelance Video Editor",
      email: "mailto:work@sarthakeai.com",
      address: { "@type": "PostalAddress", addressLocality: "New Delhi", addressRegion: "Delhi", addressCountry: "IN" },
      knowsLanguage: ["English", "Hindi"],
      hasOccupation: {
        "@type": "Occupation",
        name: "Freelance Video Editor",
        occupationLocation: { "@type": "Place", name: "Worldwide (Remote from New Delhi, India)" },
      },
      knowsAbout: [
        "YouTube Retention Video Editing",
        "Short-Form Video Editing",
        "YouTube Shorts & Instagram Reels Editing",
        "Podcast & Interview Video Editing",
        "Bitcoin & Fintech Video Editing",
        "Custom 2D Motion Graphics",
        "Brand Launch Video Production",
        "YouTube Thumbnail Design",
        "Sound Design",
      ],
      sameAs: [...VERIFIED_SAME_AS],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "Video Editing Services for Brands & Creators",
      description: "YouTube long-form editing, short-form vertical edits, podcast and interview editing, Bitcoin and fintech video editing, brand introductions, motion graphics and sound design for brands and creators worldwide.",
      url: `${SITE_URL}/services`,
      provider: { "@id": PERSON_ID },
      areaServed: "Worldwide",
      paymentAccepted: PAYMENT_ACCEPTED,
      serviceType: [
        "YouTube Video Editing",
        "Short-Form Video Editing",
        "Podcast & Interview Editing",
        "Bitcoin & Fintech Video Editing",
        "Brand Introduction Videos",
        "Motion Graphics & Sound Design",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Freelance Video Editing Services",
        itemListElement: serviceOfferings.map((service, index) => ({
          "@type": "Offer",
          position: index + 1,
          availability: "https://schema.org/InStock",
          seller: { "@id": PERSON_ID },
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: String(service.slug === "bitcoin-crypto-video-editing" ? RATES.testEdit : service.startingUsd),
            priceCurrency: "USD",
            unitText:
              service.slug === "motion-brand-animation"
                ? "minute"
                : service.slug === "bitcoin-crypto-video-editing"
                  ? "sample"
                  : "video",
          },
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.seoDescription,
            url: `${SITE_URL}/services/${service.slug}`,
          },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: homepageFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];
  return (
    <PageFrame>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <section className="hero" id="top">
          <HeroTimeline />
          <div className="hero-copy" data-home-intro>
            <div className="hero-left-anchor">
              <figure className="hero-portrait hero-reveal">
                <img
                  src="/sarthak-sharma-2026-640.webp"
                  srcSet="/sarthak-sharma-2026-640.webp 640w, /sarthak-sharma-2026-hq.webp 1254w"
                  sizes="128px"
                  alt="Sarthak Sharma, video editor and creator"
                  width="1254"
                  height="1254"
                  fetchPriority="high"
                />
              </figure>
              <h1 className="hero-reveal hero-delay-1">Hi, I’m Sarthak.</h1>
              <p className="hero-intro hero-reveal hero-delay-2">I’m a video editor and creator based in India. I edit YouTube videos, shorts, podcasts and social content for brands and creators around the world.</p>
            </div>
            <div className="hero-actions hero-reveal hero-delay-2">
              <a className="button button-secondary" href="#work">See selected work <span aria-hidden="true"><ActionArrow direction="down" /></span></a>
              <ConnectButton className="hero-connect" />
            </div>
          </div>
        </section>

        {clients.length > 0 ? (
          <section className="section selected-clients" aria-labelledby="selected-clients-title" data-reveal data-home-intro>
            <div className="clients-intro">
              <p className="kicker" id="selected-clients-title">Selected brands &amp; creators</p>
            </div>
            <ClientLogoMarquee single={clients.length === 1}>
              <ClientLogoSet />
              {clients.length > 1 ? <ClientLogoSet duplicate /> : null}
            </ClientLogoMarquee>
            <p className="clients-note">Across YouTube, Shorts, podcasts and 2D motion.</p>
          </section>
        ) : null}

        <section className="section work" id="work">
          <div className="section-head" data-reveal>
            <div><p className="kicker">Selected work</p><h2>A look at<br />what I edit.</h2></div>
          </div>
          <PortfolioGrid />
        </section>

        <section className="section about" id="about">
          <div className="about-grid">
            <p className="kicker" data-reveal>About me</p>
            <figure className="about-portrait" data-reveal>
              <img
                src="/sarthak-about-960.webp"
                srcSet="/sarthak-about-960.webp 960w, /sarthak-about-1600.webp 1600w"
                sizes="(max-width: 36rem) calc(100vw - 2.2rem), (max-width: 50rem) 32rem, (max-width: 68rem) 22rem, 24rem"
                alt="Sarthak beside his motorcycle in the mountains"
                width="1600"
                height="2132"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="about-copy" data-reveal>
              <h2>I know the edit from both sides of the timeline.</h2>
              <p className="about-intro">{homepageAboutIntro}</p>
              <AboutStoryExperience />
              <div className="about-stats" aria-label="Experience in numbers">
                {stats.map((stat) => <div key={stat.value}><strong>{stat.value}</strong><p>{stat.label}</p></div>)}
              </div>
            </div>
          </div>
        </section>

        <YouTubeShowcase initialData={youtubeShowcaseData} />

        <ClientTestimonials />

        <section className="section home-pricing" id="pricing" aria-labelledby="pricing-heading">
          <PricingTrio
            variant="home"
            finderFormats={finderFormats}
            finderSteps={finderSteps}
            headerSlot={
              <>
                <p className="kicker">Pricing</p>
                <h2 id="pricing-heading" className="pricing-heading">Simple, direct rates.</h2>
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
              <p className="pricing-workflow-note" data-reveal>
                I cut every video myself - no templates or hand-offs. Custom 2D motion, custom AI visuals, B-roll, and clean audio are included in every plan whenever the edit calls for them.
              </p>
            }
            homeFootSlot={
              <div className="pricing-home-foot" data-reveal>
                <a className="pricing-compare-jump" href="/pricing">
                  <span>See full plan breakdown</span>
                  <ActionArrow direction="right" />
                </a>
              </div>
            }
          />
        </section>

        <HomepageFaq />

        <section className="section contact" id="contact" data-reveal>
          <p className="kicker">Get in touch</p>
          <h2>Have something you want to work on?</h2>
          <div className="contact-bottom">
            <div className="contact-route-copy">
              <div className="contact-route-heading">
                <CalendarBlank className="contact-route-icon" aria-hidden="true" weight="regular" />
                <p className="contact-route-label">Prefer a call?</p>
              </div>
              <p>Book a 30-minute call.</p>
            </div>
            <div className="contact-actions">
              <ConnectButton className="contact-connect" />
            </div>
          </div>
          <div className="contact-form-intro">
            <div className="contact-write-copy">
              <div className="contact-route-heading">
                <ChatText className="contact-route-icon" aria-hidden="true" weight="regular" />
                <p className="contact-route-label">Prefer to write?</p>
              </div>
              <p>Send me a project message.</p>
            </div>
            <div className="contact-email-group">
              <span className="contact-email-inline">
                <span className="contact-or-prefix">Or email</span>
                <a className="contact-email" href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>
              </span>
              <CopyEmailButton email="work@sarthakeai.com" variant="ghost" />
            </div>
          </div>
          <ContactForm />
          <div className="contact-mobile-email-card">
            <div className="contact-mobile-email-copy">
              <span className="contact-mobile-email-label">Or email</span>
              <a className="contact-email" href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>
            </div>
            <CopyEmailButton email="work@sarthakeai.com" variant="compact" />
          </div>
        </section>
    </PageFrame>
  );
}
