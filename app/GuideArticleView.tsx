import { ActionArrow } from "./ActionArrow";
import { ConnectButton } from "./ConnectButton";
import { FaqAccordion } from "./FaqAccordion";
import { PageBreadcrumb } from "./PageBreadcrumb";
import { PageFrame } from "./PageFrame";
import { RATES } from "./pricing-data";
import { guideArticles, type GuideArticle } from "./guides-data";
import { renderRichInline } from "./rich-inline";
import { buildOrganizationSchema, PERSON_ID, SITE_URL } from "./schema-entities";

export function GuideArticleView({ guide }: { guide: GuideArticle }) {
  const canonical = `https://sarthakeai.com/guides/${guide.slug}`;
  const otherGuides = guideArticles.filter((item) => item.slug !== guide.slug);

  const structuredData = [
    buildOrganizationSchema(),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: guide.shortTitle, item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${canonical}#article`,
      headline: guide.title,
      description: guide.seoDescription,
      image: `${SITE_URL}/og/${guide.slug}.png`,
      datePublished: `${guide.publishedDate}T00:00:00.000Z`,
      dateModified: `${guide.modifiedDate}T00:00:00.000Z`,
      author: {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Sarthak Sharma",
        alternateName: "Sarthak EAI",
        url: `${SITE_URL}/`,
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      ...(guide.about ? { about: guide.about } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <PageFrame>
      <article className="standalone-page editorial-subpage guide-article-page" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

        <PageBreadcrumb
          items={[
            { name: "Home", href: "/" },
            { name: "Guides", href: "/guides" },
            { name: guide.shortTitle },
          ]}
        />

        <a className="plan-back" href="/guides" data-page-intro>
          <ActionArrow direction="left" />
          <span>All guides</span>
        </a>

        <header className="standalone-page-header service-hero-header" data-page-intro>
          <div className="service-hero-copy">
            <p className="kicker">{guide.eyebrow}</p>
            <h1 className="guide-article-title">{guide.title}</h1>
            <p className="service-hero-summary">{guide.summary}</p>
          </div>
        </header>

        <div className="guide-body-layout" data-page-intro="body">
          <aside className="guide-toc" aria-label="On this page">
            <p className="project-label">In this guide</p>
            <ol>
              {guide.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.heading}</a>
                </li>
              ))}
              <li><a href="#guide-faq">Frequently asked questions</a></li>
            </ol>
          </aside>

          <div className="guide-prose">
            {guide.directAnswer ? (
              <aside className="guide-callout guide-direct-answer" aria-label="Direct answer" data-reveal>
                <p className="project-label">Quick verdict</p>
                <p>{renderRichInline(guide.directAnswer)}</p>
              </aside>
            ) : null}
            {guide.sections.map((section) => (
              <section key={section.id} id={section.id} className="guide-section" data-reveal>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{renderRichInline(paragraph)}</p>
                ))}
                {section.subsections?.map((sub) => (
                  <div className="guide-subsection" key={sub.heading}>
                    <h3>{sub.heading}</h3>
                    <p>{renderRichInline(sub.text)}</p>
                  </div>
                ))}
                {section.bullets ? (
                  <ul className="editorial-bullet-list guide-bullet-list">
                    {section.bullets.map((bullet) => <li key={bullet}>{renderRichInline(bullet)}</li>)}
                  </ul>
                ) : null}
                {section.orderedList ? (
                  <ol className="plan-editorial__ordered guide-ordered-list">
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
                {section.paragraphs2 ? section.paragraphs2.map((paragraph) => (
                  <p key={paragraph}>{renderRichInline(paragraph)}</p>
                )) : null}
                {section.callout ? (
                  <aside className="guide-callout">
                    <p className="project-label">{section.callout.label}</p>
                    <p>{renderRichInline(section.callout.text)}</p>
                  </aside>
                ) : null}
                {section.ctaLink ? (
                  <p className="guide-cta-inline">
                    <a className="button button-primary" href={section.ctaLink.href}>
                      {section.ctaLink.label} <span aria-hidden="true"><ActionArrow /></span>
                    </a>
                  </p>
                ) : null}
              </section>
            ))}

            <section className="guide-section guide-faq-section" id="guide-faq" aria-labelledby="guide-faq-heading" data-reveal>
              <p className="kicker">FAQs</p>
              <h2 id="guide-faq-heading">Frequently asked questions.</h2>
              <FaqAccordion items={guide.faqs} numbered />
            </section>
          </div>
        </div>

        <section className="editorial-cta-rail" aria-labelledby="guide-cta-heading" data-reveal>
          <div className="editorial-cta-copy">
            <p className="kicker">Work with Sarthak</p>
            <h2 id="guide-cta-heading">Need a reliable editor for your channel or brand?</h2>
            <p>
              Start with a{" "}
              <a className="editorial-inline-link" href="/pricing/test-edit">${RATES.testEdit} paid test edit</a>,{" "}
              <a className="editorial-inline-link" href="/pricing">compare all pricing plans</a>, or email{" "}
              <a className="editorial-inline-link" href="mailto:work@sarthakeai.com">work@sarthakeai.com</a>.
            </p>
          </div>
          <div className="editorial-cta-action">
            <ConnectButton className="contact-connect" />
          </div>
        </section>

        <nav className="service-cross-nav" aria-label="More video editing guides" data-reveal>
          <p className="project-label">More guides</p>
          <div className="service-study-links">
            {otherGuides.map((item) => (
              <a key={item.slug} className="service-pill-link" href={`/guides/${item.slug}`}>
                <span>{item.shortTitle}</span>
                <span aria-hidden="true"><ActionArrow /></span>
              </a>
            ))}
          </div>
        </nav>
      </article>
    </PageFrame>
  );
}
