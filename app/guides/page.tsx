import type { Metadata } from "next";
import { ActionArrow } from "../ActionArrow";
import { ConnectButton } from "../ConnectButton";
import { PageBreadcrumb } from "../PageBreadcrumb";
import { PageFrame } from "../PageFrame";
import { guideArticles } from "../guides-data";

const title = "Video Editing Guides: Hiring & Pricing | Sarthak EAI";
const description =
  "Field-tested video editing playbooks on hiring a YouTube editor, $50 test edits vs retainers, human podcast clipping & freelancer vs agency trade-offs.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides" },
  openGraph: {
    title,
    description,
    siteName: "Sarthak EAI",
    url: "/guides",
    type: "website",
    images: [{ url: "/og/guides.png", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/guides.png"],
  },
};

export default function GuidesIndexPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
        { "@type": "ListItem", position: 2, name: "Guides", item: "https://sarthakeai.com/guides" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://sarthakeai.com/guides#collection",
      name: title,
      description,
      url: "https://sarthakeai.com/guides",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: guideArticles.map((guide, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `https://sarthakeai.com/guides/${guide.slug}`,
          name: guide.title,
        })),
      },
    },
  ];

  return (
    <PageFrame>
      <section className="standalone-page editorial-subpage guides-index-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

        <header className="standalone-page-header service-hero-header" data-page-intro>
          <div className="service-hero-copy">
            <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Guides" }]} />
            <p className="kicker">Guides</p>
            <h1>Practical video editing guides for founders &amp; creators.</h1>
            <p className="service-hero-summary">
              Straight playbooks on hiring a reliable YouTube editor, pricing test edits and monthly retainers, repurposing Bitcoin &amp; fintech podcasts into daily clips, and building a fast remote editing workflow.
            </p>
            <div className="service-hero-actions">
              <ConnectButton className="hero-connect" />
              <a className="button button-secondary" href="/pricing">
                View pricing <span aria-hidden="true"><ActionArrow /></span>
              </a>
            </div>
          </div>
        </header>

        <div className="guides-journal-grid">
          {guideArticles.map((guide, index) => (
            <article key={guide.slug} className="guide-journal-entry" data-page-intro={index < 2 ? "body" : undefined} data-reveal>
              <div className="project-meta-line guide-journal-meta">
                <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="project-category">{guide.eyebrow}</span>
              </div>
              <h2>
                <a href={`/guides/${guide.slug}`}>{guide.title}</a>
              </h2>
              <p className="guide-journal-desc">{guide.summary}</p>
              <a className="service-row-link guide-journal-cta" href={`/guides/${guide.slug}`}>
                <span>Read guide</span>
                <i aria-hidden="true"><ActionArrow /></i>
              </a>
            </article>
          ))}
        </div>

        <section className="editorial-cta-rail" aria-labelledby="guides-cta-heading" data-reveal>
          <div className="editorial-cta-copy">
            <p className="kicker">Start with a test edit</p>
            <h2 id="guides-cta-heading">Want to skip the guesswork and test an edit on your footage?</h2>
            <p>
              Book a free 30-minute call, start with a{" "}
              <a className="editorial-inline-link" href="/pricing/test-edit">$50 paid test edit</a>, or email{" "}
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
