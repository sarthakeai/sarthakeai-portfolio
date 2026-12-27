import { ActionArrow } from "./ActionArrow";
import { getCaseStudyPath, getNextCaseStudy, type CaseStudy } from "./case-study-data";
import { getCaseStudyEditorial } from "./case-study-editorial";
import { CaseStudyMedia } from "./CaseStudyMedia";
import { ConnectButton } from "./ConnectButton";
import { PageFrame } from "./PageFrame";
import { getServicePathForCaseStudy } from "./services-data";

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
  const canonical = `https://sarthakeai.com/work/${routeSlug}`;
  const nextStudy = getNextCaseStudy(study.slug);
  const relatedService = getServicePathForCaseStudy(routeSlug);
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
      { "@type": "ListItem", position: 2, name: "Work", item: "https://sarthakeai.com/work" },
      { "@type": "ListItem", position: 3, name: study.title, item: canonical },
    ],
  };
  const videoObjects = study.media.map((item) => {
    const thumbnailUrl = toAbsoluteUrl(item.poster);
    const contentUrl = toAbsoluteUrl(item.videoUrl);
    const embedUrl = toYouTubeEmbedUrl(item.externalUrl);
    return {
      "@type": "VideoObject",
      name: item.title,
      description: editorial.seoDescription,
      uploadDate: editorial.publishedDate,
      ...(thumbnailUrl ? { thumbnailUrl } : {}),
      ...(contentUrl ? { contentUrl } : {}),
      ...(embedUrl ? { embedUrl } : {}),
      creator: { "@id": "https://sarthakeai.com/#person" },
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
    creator: { "@id": "https://sarthakeai.com/#person" },
    ...(study.media[0]?.poster ? { image: toAbsoluteUrl(study.media[0].poster) } : {}),
    ...(videoObjects.length > 0 ? { hasPart: videoObjects } : {}),
  };
  const structuredData = [breadcrumbData, creativeWorkData];

  return (
    <PageFrame>
      <article className="standalone-page case-study-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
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
        <aside className="case-study-cta" data-project-reveal aria-label="Work with Sarthak">
          <div className="case-study-cta-copy">
            <p className="project-label">Need editing like this?</p>
            <p>
              Book a free 30-minute call, see{" "}
              <a className="editorial-inline-link" href={`/pricing/${relatedService.pricingSlug}`}>{relatedService.pricingLabel}</a>, or explore{" "}
              <a className="editorial-inline-link" href={`/services/${relatedService.slug}`}>{relatedService.label}</a>.
            </p>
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
