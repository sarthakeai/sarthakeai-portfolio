/* eslint-disable @next/next/no-img-element -- Reuses optimized portfolio poster assets. */
import { ActionArrow } from "../ActionArrow";
import type { Metadata } from "next";
import { caseStudies, getCaseStudyPath } from "../case-study-data";
import { getCaseStudyEditorial } from "../case-study-editorial";
import { ConnectButton } from "../ConnectButton";
import { PageBreadcrumb } from "../PageBreadcrumb";
import { PageFrame } from "../PageFrame";
import { RATES } from "../pricing-data";
import { PERSON_ID, SITE_URL, WEBSITE_ID } from "../schema-entities";
import { WorkShortFormCard } from "../WorkShortFormCard";

const title = "Video Editing Portfolio & Case Studies | Sarthak EAI";
const description = "Watch video editing case studies for Swan Bitcoin, Roxom, 21st Capital & Bitcoin Treasuries across Shorts, YouTube, podcasts & 2D brand motion.";

const categoryTitles: Record<string, string> = {
  "21st-capital-introduction": "Brand Introductions",
  "xiaomi-13-pro-review": "YouTube Long-Form",
  "motion-brand-animation": "Brand & 2D Motion",
  "21st-capital-interview": "Podcasts & Interviews",
};

const featuredCaseStudyList = [
  {
    href: "/work/shorts",
    title: "Swan Bitcoin & Roxom Short-Form Edits",
    detail: "16 vertical 9:16 clips (12 Swan Bitcoin, 4 Roxom) built for X, Shorts, and Reels.",
  },
  {
    href: "/work/21st-capital-introduction",
    title: "21st Capital Brand Introduction",
    detail: "60-second presenter-led intro pairing custom 2D financial diagrams with clean sound design.",
  },
  {
    href: "/work/xiaomi-13-pro-review",
    title: "Xiaomi 13 Pro YouTube Review",
    detail: "Long-form tech review scripted, filmed, and edited for @sarthakeai.",
  },
  {
    href: "/work/motion-brand-animation",
    title: "Bitcoin Treasuries, HashrateUp x Swan & Swan 2D Motion",
    detail: "Custom logo reveals and identity animations, zero templates.",
  },
  {
    href: "/work/21st-capital-interview",
    title: "21st Capital Podcast & Interview",
    detail: "Conversation-led interview paced for YouTube watch time and clip extraction.",
  },
] as const;

const clientProofCards = [
  {
    client: "Swan Bitcoin",
    scope: "Vertical Shorts, Reels, and X clips plus logo and co-branded motion (HashrateUp x Swan).",
    style: "Hook-first macro interview cuts, mobile-safe captions, contextual cutaways, and restrained finance-grade SFX.",
    cadence: "Ongoing high-frequency pipeline (~30 Shorts/month across Swan Bitcoin and Simply Bitcoin over 2+ years).",
    links: [
      { href: "/work/shorts", label: "Watch Shorts" },
      { href: "/work/motion-brand-animation", label: "2D Motion" },
      { href: "/pricing/test-edit", label: "Book $50 test edit" },
    ],
  },
  {
    client: "Simply Bitcoin",
    scope: "Vertical short-form social edits built for X, YouTube Shorts, and Reels.",
    style: "High-clarity Bitcoin commentary cuts anchored on sharp openers, readable muted-feed captions, clean B-roll, and crisp voice cleanup.",
    cadence: "Recurring monthly pipeline (part of ~30 Shorts/month across Swan Bitcoin and Simply Bitcoin over 2+ years).",
    links: [
      { href: "mailto:work@sarthakeai.com", label: "Request matched clips" },
      { href: "/pricing/test-edit", label: "Book $50 test edit" },
    ],
  },
  {
    client: "BTC Sessions",
    scope: "Bitcoin education and short-form social video editing.",
    style: "Structured visual hierarchy for technical explainers, accurate terminology captions, tidy step-by-step pacing, and clear vocal mixing.",
    cadence: "Project-based delivery matched to channel publishing schedules.",
    links: [
      { href: "mailto:work@sarthakeai.com", label: "Request sample links" },
      { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech editing" },
    ],
  },
  {
    client: "Zimo Media",
    scope: "Video editing collaboration across client media and creator deliverables.",
    style: "Brand-matched execution, clean visual rhythm, consistent export specs, and direct feedback loops with zero hand-off drag.",
    cadence: "Deadline-driven turnaround (1 day Shorts, 2-3 days long-form).",
    links: [
      { href: "mailto:work@sarthakeai.com", label: "Request references" },
      { href: "/pricing/test-edit", label: "Start $50 test edit" },
    ],
  },
] as const;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work" },
  openGraph: { title, description, siteName: "Sarthak EAI", url: "/work", type: "website", images: [{ url: "/og/work.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og/work.png"] },
};

export default function WorkPage() {
  const workStructuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/work` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/work#collection`,
      name: title,
      description,
      url: `${SITE_URL}/work`,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": PERSON_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: caseStudies.map((study, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}${getCaseStudyPath(study.slug)}`,
          name: study.title,
          description: getCaseStudyEditorial(study.slug).seoDescription,
        })),
      },
    },
  ];

  return (
    <PageFrame>
      <section className="standalone-page work-index-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(workStructuredData) }} />
        <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Work" }]} />
        <header className="standalone-page-header">
          <h1 data-work-reveal="text">Selected video editing work</h1>
          <p className="standalone-page-lede" data-work-reveal="text">
            Video editing across short-form, YouTube, podcasts, brands and 2D motion.
          </p>
        </header>
        {caseStudies.length > 0 ? <div className="work-index-grid">
          {caseStudies.map((study) => {
            const poster = study.media[0];
            const isShortFormStudy = study.slug === "short-form-video";
            if (isShortFormStudy) return <WorkShortFormCard key={study.slug} study={study} />;
            return (
              <article className="work-index-card" data-work-reveal="card" key={study.slug}>
                <a className="work-index-media" href={`/work/${study.slug}`} aria-label={`View ${study.title}`}>
                  {poster ? <img src={poster.poster} alt={`${study.title} - ${study.category} video editing by Sarthak Sharma`} width={poster.width} height={poster.height} loading="eager" decoding="async" /> : null}
                </a>
                <div className="work-index-caption">
                  <p className="work-index-meta">{study.client}</p>
                  <div className="work-index-caption-row">
                    <h2><a href={`/work/${study.slug}`}>{categoryTitles[study.slug] ?? study.title}</a></h2>
                    <a className="work-index-link" href={`/work/${study.slug}`} aria-label={`View ${study.title}`}>View project <span aria-hidden="true"><ActionArrow /></span></a>
                  </div>
                </div>
              </article>
            );
          })}
        </div> : <p className="portfolio-empty">No projects to show right now.</p>}

        <section className="work-editorial-section" aria-labelledby="work-track-record-heading">
          <p className="kicker">Track record</p>
          <h2 id="work-track-record-heading">Featured case studies</h2>
          <p className="work-editorial-intro">
            Over the last 5+ years I have edited 380+ long-form videos and 800+ shorts for Bitcoin brands, fintech teams, podcasts, and creators, alongside my own @sarthakeai tech channel. I cut every piece myself in Premiere Pro and After Effects, using AI tools for clean audio, 2D visuals, and original B-roll whenever stock footage falls short.
          </p>
          <ul className="work-case-summary-list">
            {featuredCaseStudyList.map((item) => (
              <li key={item.href}>
                <a className="editorial-inline-link" href={item.href}><strong>{item.title}</strong></a>
                <span> - {item.detail}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="work-editorial-section" id="client-proof" aria-labelledby="work-proof-cards-heading">
          <div className="work-proof-head">
            <p className="kicker">Zero-NDA summaries</p>
            <h2 id="work-proof-cards-heading">Client proof cards</h2>
            <p className="work-editorial-intro">
              Not every client engagement belongs in a public embed grid, either due to brand distribution rules or ongoing production volume. These four cards summarize scope, editorial focus, and delivery cadence without breaking confidentiality - reach out if you want format-matched sample links relevant to your channel.
            </p>
          </div>
          <div className="client-proof-grid">
            {clientProofCards.map((card) => (
              <article className="client-proof-card" key={card.client}>
                <h3>{card.client}</h3>
                <dl className="client-proof-dl">
                  <div>
                    <dt>Format scope</dt>
                    <dd>{card.scope}</dd>
                  </div>
                  <div>
                    <dt>Style &amp; pacing</dt>
                    <dd>{card.style}</dd>
                  </div>
                  <div>
                    <dt>Delivery cadence</dt>
                    <dd>{card.cadence}</dd>
                  </div>
                </dl>
                <div className="client-proof-links">
                  {card.links.map((link) => (
                    <a className="service-pill-link" key={`${card.client}-${link.label}`} href={link.href}>
                      <span>{link.label}</span>
                      <span aria-hidden="true"><ActionArrow /></span>
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="editorial-cta-rail" aria-labelledby="work-cta-heading">
          <div className="editorial-cta-copy" data-page-intro="body" data-reveal>
            <p className="kicker">Start a project</p>
            <h2 id="work-cta-heading">Want pacing like this on your channel?</h2>
            <p>
              Book a free 30-minute call, start with a{" "}
              <a className="editorial-inline-link" href="/pricing/test-edit">${RATES.testEdit} paid test edit</a>, reserve{" "}
              <a className="editorial-inline-link" href="/pricing/retainer">monthly editing retainers</a>, or{" "}
              <a className="editorial-inline-link" href="/pricing">compare all packages</a>.
            </p>
          </div>
          <div className="editorial-cta-action" data-page-intro="body" data-reveal>
            <ConnectButton className="contact-connect" />
          </div>
        </section>
      </section>
    </PageFrame>
  );
}
