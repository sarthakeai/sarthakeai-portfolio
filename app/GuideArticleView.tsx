import { ActionArrow } from "./ActionArrow";
import { ConnectButton } from "./ConnectButton";
import { FaqAccordion } from "./FaqAccordion";
import { PageFrame } from "./PageFrame";
import { RATES } from "./pricing-data";
import { guideArticles, type GuideArticle } from "./guides-data";

export function GuideArticleView({ guide }: { guide: GuideArticle }) {
  const canonical = `https://sarthakeai.com/guides/${guide.slug}`;
  const otherGuides = guideArticles.filter((item) => item.slug !== guide.slug);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
        { "@type": "ListItem", position: 2, name: "Guides", item: "https://sarthakeai.com/guides" },
        { "@type": "ListItem", position: 3, name: guide.shortTitle, item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${canonical}#article`,
      headline: guide.title,
      description: guide.seoDescription,
      image: `https://sarthakeai.com/og/${guide.slug}.png`,
      datePublished: `${guide.publishedDate}T00:00:00.000Z`,
      dateModified: `${guide.publishedDate}T00:00:00.000Z`,
      author: {
        "@type": "Person",
        "@id": "https://sarthakeai.com/#person",
        name: "Sarthak Sharma",
        url: "https://sarthakeai.com/",
      },
      publisher: {
        "@type": "Person",
        "@id": "https://sarthakeai.com/#person",
        name: "Sarthak Sharma",
        url: "https://sarthakeai.com/",
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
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
            {guide.sections.map((section) => (
              <section key={section.id} id={section.id} className="guide-section" data-reveal>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets ? (
                  <ul className="editorial-bullet-list guide-bullet-list">
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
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
                              cellIndex === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={cell}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {section.callout ? (
                  <aside className="guide-callout">
                    <p className="project-label">{section.callout.label}</p>
                    <p>{section.callout.text}</p>
                  </aside>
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
