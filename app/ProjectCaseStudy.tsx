import { ActionArrow } from "./ActionArrow";
import { getCaseStudyPath, getNextCaseStudy, type CaseStudy } from "./case-study-data";
import { getCaseStudyEditorial, videoMetaById } from "./case-study-editorial";
import { CaseStudyMedia } from "./CaseStudyMedia";
import { ConnectButton } from "./ConnectButton";
import { PageBreadcrumb } from "./PageBreadcrumb";
import { PageFrame } from "./PageFrame";
import { renderRichInline } from "./rich-inline";
import { PERSON_ID, SITE_URL } from "./schema-entities";
import { getServicePathForCaseStudy } from "./services-data";

const extraLinksByRouteSlug: Record<string, readonly { href: string; label: string }[]> = {
  shorts: [
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech video editing" },
    { href: "/pricing/test-edit", label: "$50 paid test edit" },
    { href: "/guides/repurpose-bitcoin-podcast-into-shorts", label: "repurpose a podcast into 15 clips" },
  ],
  "21st-capital-introduction": [
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech video editing" },
    { href: "/pricing/test-edit", label: "$50 paid test edit" },
    { href: "/work/motion-brand-animation", label: "Bitcoin Treasuries & Swan 2D motion work" },
  ],
  "xiaomi-13-pro-review": [
    { href: "/services/tech-saas-youtube-editor", label: "tech & B2B SaaS YouTube editor" },
    { href: "/pricing/retainer", label: "monthly YouTube editing retainer" },
    { href: "/pricing/test-edit", label: "$50 paid test edit" },
    { href: "/guides/how-to-hire-a-youtube-video-editor", label: "how to hire a YouTube video editor" },
  ],
  "motion-brand-animation": [
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech video editing" },
    { href: "/pricing/test-edit", label: "$50 paid test edit" },
    { href: "/work/21st-capital-introduction", label: "21st Capital brand intro case study" },
  ],
  "21st-capital-interview": [
    { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & fintech video editing" },
    { href: "/pricing/retainer", label: "monthly podcast editing retainer" },
    { href: "/work/shorts", label: "Swan Bitcoin & Roxom Shorts edits" },
    { href: "/guides/repurpose-bitcoin-podcast-into-shorts", label: "turn a podcast into 15 human-edited Shorts" },
  ],
};

function toAbsoluteUrl(value?: string) {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value, "https://sarthakeai.com").href;
}

function toYouTubeEmbedUrl(value?: string) {
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
    }
    if (parsed.hostname.endsWith("youtube.com")) {
      const id = parsed.pathname.startsWith("/embed/") ? parsed.pathname.split("/")[2] : parsed.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function ProjectCaseStudy({ study, routeSlug = study.slug, boxedStory = false, displayTitle = study.title }: { study: CaseStudy; routeSlug?: string; boxedStory?: boolean; displayTitle?: string }) {
  const editorial = getCaseStudyEditorial(study.slug);
  const canonical = `${SITE_URL}/work/${routeSlug}`;
  const nextStudy = getNextCaseStudy(study.slug);
  const relatedService = getServicePathForCaseStudy(routeSlug);
  const extraLinks = extraLinksByRouteSlug[routeSlug] ?? [];
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/work` },
      { "@type": "ListItem", position: 3, name: study.title, item: canonical },
    ],
  };
  const videoObjects = study.media.map((item) => {
    const thumbnailUrl = toAbsoluteUrl(item.poster);
    const contentUrl = toAbsoluteUrl(item.videoUrl);
    const embedUrl = toYouTubeEmbedUrl(item.externalUrl);
    const videoMeta = videoMetaById[item.id];
    return {
      "@type": "VideoObject",
      name: item.title,
      description: videoMeta?.description ?? editorial.seoDescription,
      uploadDate: videoMeta?.uploadDate ?? editorial.publishedDate,
      ...(videoMeta?.duration ? { duration: videoMeta.duration } : {}),
      ...(thumbnailUrl ? { thumbnailUrl } : {}),
      ...(contentUrl ? { contentUrl } : {}),
      ...(embedUrl ? { embedUrl } : {}),
      creator: { "@id": PERSON_ID },
    };
  });
  const creativeWorkData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${canonical}#project`,
    name: study.title,
    headline: displayTitle,
    description: editorial.seoDescription,
    url: canonical,
    genre: study.category,
    keywords: study.roles.join(", "),
    creator: { "@id": PERSON_ID },
    ...(study.media[0]?.poster ? { image: toAbsoluteUrl(study.media[0].poster) } : {}),
    ...(videoObjects.length > 0 ? { hasPart: videoObjects } : {}),
  };
  const structuredData = [breadcrumbData, creativeWorkData];

  return (
    <PageFrame>
      <article className="standalone-page case-study-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <PageBreadcrumb
          items={[
            { name: "Home", href: "/" },
            { name: "Work", href: "/work" },
            { name: study.title },
          ]}
        />
        <a className="plan-back case-study-top-back" href="/work" data-project-reveal>
          <ActionArrow direction="left" />
          <span>All selected work</span>
        </a>
        <header className="standalone-page-header">
          <h1 data-project-reveal>{displayTitle}</h1>
        </header>
        {boxedStory ? <dl className="case-study-meta shorts-project-meta" aria-label={`${study.title} project details`}>
          <div data-project-reveal><dt>The project</dt><dd>{study.description}</dd></div>
          {study.roles.length > 0 ? <div data-project-reveal><dt>My role</dt><dd>{study.roles.join(" · ")}</dd></div> : null}
          <div data-project-reveal><dt>Platforms</dt><dd>{study.platforms?.join(" · ")}</dd></div>
        </dl> : <dl className="case-study-meta" aria-label={`${study.title} project details`}>
          <div data-project-reveal><dt>Client / brand</dt><dd>{study.client}</dd></div>
          <div data-project-reveal><dt>Category</dt><dd>{study.category}</dd></div>
          {study.roles.length > 0 ? <div data-project-reveal><dt>Role</dt><dd>{study.roles.join(" · ")}</dd></div> : null}
        </dl>}
        <CaseStudyMedia media={study.media} projectTitle={study.title} portrait={study.ratio === "portrait"} showCenterPlay={study.ratio === "portrait"} />
        {study.media.map((item) => {
          const embedUrl = toYouTubeEmbedUrl(item.externalUrl);
          if (!embedUrl) return null;
          const videoId = embedUrl.split("/").pop();
          return (
            <div key={`yt-fallback-${item.id}`} className="service-study-links" style={{ marginTop: "0.75rem" }}>
              <noscript>
                <iframe
                  src={`${embedUrl}?rel=0`}
                  title={`${item.title} - ${study.title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </noscript>
              <a
                className="editorial-inline-link"
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch {item.title} on YouTube
              </a>
            </div>
          );
        })}
        <div className={`case-study-story${boxedStory ? " shorts-project-approach" : ""}`}>
          {!boxedStory ? <section data-project-reveal aria-labelledby={`${study.slug}-project`}>
            <p className="project-label" id={`${study.slug}-project`}>The project</p>
            <p>{study.description}</p>
          </section> : null}
          <section data-project-reveal aria-labelledby={`${study.slug}-approach`}>
            <p className="project-label" id={`${study.slug}-approach`}>The edit / approach</p>
            <p>{editorial.supportingCopy}</p>
            <p className="case-study-breakdown">{editorial.editorialBreakdown}</p>
            {editorial.craftHighlights.length > 0 ? (
              <ul className="case-study-highlights">
                {editorial.craftHighlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
            ) : null}
          </section>
        </div>
        <div className="case-study-teardown">
          <section className="case-study-teardown__section" aria-labelledby={`${study.slug}-specs`}>
            <h2 id={`${study.slug}-specs`}>Project specs</h2>
            <div className="guide-table-wrap">
              <table className="guide-table">
                <thead>
                  <tr>
                    <th scope="col">Project Spec</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {editorial.specRows.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>
                        {/^https?:\/\//i.test(value) ? (
                          <a className="editorial-inline-link" href={value} target="_blank" rel="noopener noreferrer">
                            Watch on YouTube
                          </a>
                        ) : value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="case-study-teardown__section" aria-labelledby={`${study.slug}-challenge`}>
            <h2 id={`${study.slug}-challenge`}>The Viewer / Editorial Challenge</h2>
            <p>{editorial.challengeText}</p>
          </section>

          <section className="case-study-teardown__section" aria-labelledby={`${study.slug}-craft`}>
            <h2 id={`${study.slug}-craft`}>Concrete Timeline Craft Breakdown</h2>
            <ul className="editorial-bullet-list case-study-craft-list">
              {editorial.craftPoints.map((point) => (
                <li key={point}>{renderRichInline(point)}</li>
              ))}
            </ul>
          </section>

          <section className="case-study-teardown__section case-study-ai-split" aria-labelledby={`${study.slug}-ai-human`}>
            <h2 id={`${study.slug}-ai-human`}>What AI Assisted vs. What Stayed Human</h2>
            <div className="case-study-ai-grid">
              <div>
                <h3>AI assisted</h3>
                <p>{editorial.aiAssisted}</p>
              </div>
              <div>
                <h3>Stayed human</h3>
                <p>{editorial.stayedHuman}</p>
              </div>
            </div>
          </section>

          <section className="case-study-teardown__section" aria-labelledby={`${study.slug}-closing`}>
            <h2 id={`${study.slug}-closing`}>{editorial.closingHeading}</h2>
            <p>{renderRichInline(editorial.closingText)}</p>
          </section>
        </div>
        <aside className="case-study-cta" data-project-reveal aria-label="Work with Sarthak">
          <div className="case-study-cta-copy">
            <p className="project-label">Need editing like this?</p>
            <p>
              Book a free 30-minute call, see{" "}
              <a className="editorial-inline-link" href={`/pricing/${relatedService.pricingSlug}`}>{relatedService.pricingLabel}</a>, or explore{" "}
              <a className="editorial-inline-link" href={`/services/${relatedService.slug}`}>{relatedService.label}</a>.
            </p>
            {extraLinks.length > 0 ? (
              <div className="service-study-links" style={{ marginTop: "0.9rem" }}>
                {extraLinks.map((item) => (
                  <a key={item.href} className="service-pill-link" href={item.href}>
                    <span>{item.label}</span>
                    <span aria-hidden="true"><ActionArrow /></span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div className="case-study-cta-actions">
            <ConnectButton className="contact-connect" />
          </div>
        </aside>
        <nav className="case-study-navigation" data-project-reveal aria-label="Project navigation">
          <a className="text-link case-study-back" href="/work">All selected work <span aria-hidden="true"><ActionArrow direction="left" /></span></a>
          {nextStudy ? <a className="case-study-next" href={getCaseStudyPath(nextStudy.slug)}><span className="project-label">Next project</span><strong>{nextStudy.title}</strong><i aria-hidden="true"><ActionArrow direction="right" /></i></a> : null}
        </nav>
      </article>
    </PageFrame>
  );
}
