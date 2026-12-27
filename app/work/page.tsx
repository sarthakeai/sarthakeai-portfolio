/* eslint-disable @next/next/no-img-element -- Reuses optimized portfolio poster assets. */
import { ActionArrow } from "../ActionArrow";
import type { Metadata } from "next";
import { caseStudies, getCaseStudyPath } from "../case-study-data";
import { getCaseStudyEditorial } from "../case-study-editorial";
import { ConnectButton } from "../ConnectButton";
import { PageFrame } from "../PageFrame";
import { RATES } from "../pricing-data";
import { WorkShortFormCard } from "../WorkShortFormCard";

const title = "Video Editing Portfolio: YouTube & Shorts | Sarthak Sharma";
const description = "Selected video editing portfolio by Sarthak Sharma across YouTube long-form, short-form Shorts & Reels, podcasts, brand introductions and 2D motion graphics.";

const categoryTitles: Record<string, string> = {
  "21st-capital-introduction": "Brand Introductions",
  "xiaomi-13-pro-review": "YouTube Long-Form",
  "motion-brand-animation": "Brand & 2D Motion",
  "21st-capital-interview": "Podcasts & Interviews",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work" },
  openGraph: { title, description, siteName: "Sarthak EAI", url: "/work", type: "website", images: [{ url: "/og-white.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-white.png"] },
};

export default function WorkPage() {
  const workStructuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": "https://sarthakeai.com/work#collection",
    name: title,
    description,
    url: "https://sarthakeai.com/work",
    isPartOf: { "@id": "https://sarthakeai.com/#website" },
    about: { "@id": "https://sarthakeai.com/#person" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: caseStudies.map((study, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `https://sarthakeai.com${getCaseStudyPath(study.slug)}`,
        name: study.title,
        description: getCaseStudyEditorial(study.slug).seoDescription,
      })),
    },
  };

  return (
    <PageFrame>
      <section className="standalone-page work-index-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(workStructuredData) }} />
        <header className="standalone-page-header">
          <h1 data-work-reveal="text">Selected video editing work</h1>
          <p className="standalone-page-lede" data-work-reveal="text">Video editing across short-form, YouTube, brands, motion and interviews.</p>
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
        <section className="editorial-cta-rail" aria-labelledby="work-cta-heading">
          <div className="editorial-cta-copy" data-page-intro="body" data-reveal>
            <p className="kicker">Start a project</p>
            <h2 id="work-cta-heading">Want pacing like this on your channel?</h2>
            <p>
              Book a free 30-minute call, start with a{" "}
              <a className="editorial-inline-link" href="/pricing/test-edit">${RATES.testEdit} paid test edit</a>, or{" "}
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
