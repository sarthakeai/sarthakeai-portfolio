import type { Metadata } from "next";
import { ActionArrow } from "../../ActionArrow";
import { CaseStudyMedia } from "../../CaseStudyMedia";
import { ConnectButton } from "../../ConnectButton";
import { FaqAccordion } from "../../FaqAccordion";
import { PageFrame } from "../../PageFrame";
import { RATES } from "../../pricing-data";
import { getCaseStudy } from "../../case-study-data";

const title = "Freelance Video Editor in India (Global) | Sarthak Sharma";
const description =
  "Hire Sarthak Sharma, a New Delhi freelance video editor working remotely with US, UK, EU & Indian brands across YouTube, Shorts, podcasts & 2D motion.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/services/video-editor-india" },
  openGraph: {
    title,
    description,
    siteName: "Sarthak EAI",
    url: "/services/video-editor-india",
    type: "website",
    images: [{ url: "/og/video-editor-india.png", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/video-editor-india.png"],
  },
};

const indiaFaqs = [
  {
    question: "Where in India are you based, and do you work with international clients?",
    answer:
      "I am based in New Delhi, India and work remotely with brands, podcasts, and YouTube creators across the United States, United Kingdom, Europe, Canada, Australia, and India.",
  },
  {
    question: "How does the India time zone (IST) work for US and European clients?",
    answer:
      "It creates a natural overnight turnaround advantage. US and European teams upload raw footage at the end of their workday, I edit during New Delhi hours, and review links are waiting in your inbox the next morning.",
  },
  {
    question: "Do you edit videos in both English and Hindi?",
    answer:
      "Yes - I edit English-language YouTube videos, podcasts, and social clips for international clients (including Swan Bitcoin, Roxom, and 21st Capital) as well as Hindi and Hinglish videos for Indian creators and brands.",
  },
  {
    question: "How do international payments and invoicing work?",
    answer:
      "I work via Wise, PayPal, international bank transfer, Upwork escrow, or Bitcoin / USDC - with clear per-project or monthly retainer terms.",
  },
];

export default function VideoEditorIndiaPage() {
  const canonical = "https://sarthakeai.com/services/video-editor-india";
  const featuredMedia = [
    getCaseStudy("21st-capital-introduction")?.media[0],
    getCaseStudy("xiaomi-13-pro-review")?.media[0],
    getCaseStudy("motion-brand-animation")?.media[0],
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://sarthakeai.com/" },
        { "@type": "ListItem", position: 2, name: "Services", item: "https://sarthakeai.com/services" },
        { "@type": "ListItem", position: 3, name: "Video Editor in India", item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${canonical}#local-service`,
      name: "Sarthak Sharma - Freelance Video Editor (New Delhi, India)",
      alternateName: "Sarthak EAI",
      description,
      url: canonical,
      image: "https://sarthakeai.com/og/video-editor-india.png",
      email: "mailto:work@sarthakeai.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "New Delhi",
        addressRegion: "Delhi",
        addressCountry: "IN",
      },
      areaServed: [
        { "@type": "Country", name: "India" },
        { "@type": "Country", name: "United States" },
        { "@type": "Country", name: "United Kingdom" },
        { "@type": "Place", name: "Worldwide" },
      ],
      knowsLanguage: ["English", "Hindi"],
      founder: { "@id": "https://sarthakeai.com/#person" },
      sameAs: [
        "https://www.youtube.com/@sarthakeai",
        "https://x.com/sarthakeai",
        "https://www.instagram.com/sarthak.eai",
        "https://www.linkedin.com/in/sarthakeai",
        "https://www.upwork.com/freelancers/~01a047caaf8c8ed5b6",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: "Freelance Video Editing Services in India (Worldwide Remote)",
      serviceType: "Video Editing",
      description,
      url: canonical,
      provider: { "@id": "https://sarthakeai.com/#person" },
      areaServed: ["India", "United States", "United Kingdom", "Worldwide"],
      offers: {
        "@type": "Offer",
        price: String(RATES.testEdit),
        priceCurrency: "USD",
        url: "https://sarthakeai.com/pricing",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: indiaFaqs.map((faq) => ({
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
            <p className="kicker">New Delhi · Worldwide remote</p>
            <h1>Freelance Video Editor in India for Global Brands &amp; Creators</h1>
            <p className="service-hero-summary">
              Based in New Delhi, I edit YouTube videos, Shorts &amp; Reels, podcasts, company introductions, and 2D brand animations for international fintech/Bitcoin teams, global creators, and Indian brands - combining clean editing and 2D motion with overnight turnaround for US and European teams.
            </p>
            <div className="service-hero-actions">
              <ConnectButton className="hero-connect" />
              <a className="button button-secondary" href="/pricing">
                View USD pricing <span aria-hidden="true"><ActionArrow /></span>
              </a>
            </div>
          </div>
        </header>

        <section className="editorial-section editorial-two-col" aria-labelledby="india-edge-heading" data-page-intro="body" data-reveal>
          <div className="editorial-col">
            <p className="kicker">Why teams hire me from India</p>
            <h2 id="india-edge-heading">Global quality, overnight turnaround.</h2>
            <ul className="editorial-bullet-list">
              <li>Proven international track record with Swan Bitcoin, Roxom, 21st Capital, Bitcoin Treasuries, Simply Bitcoin, Zimo Media, and BTC Sessions</li>
              <li>Overnight delivery cycle for US &amp; UK teams: upload footage before signing off, review finished cuts the next morning</li>
              <li>Native fluency in English &amp; Hindi - comfortable editing deep financial/technical interviews as well as creator-led tech reviews</li>
              <li>Direct editor-to-founder communication (no agency middlemen or rotating junior pools)</li>
            </ul>
          </div>
          <div className="editorial-col editorial-col-divided">
            <p className="kicker">Time zone &amp; delivery</p>
            <h2>Built for easy remote collaboration.</h2>
            <ul className="editorial-bullet-list">
              <li>US East (EST) &amp; West (PST): live call overlap mornings/evenings plus overnight editing windows</li>
              <li>UK &amp; Europe (GMT / CET): 4.5–5.5 hours of live daily overlap for rapid revision cycles</li>
              <li>New Delhi, Bengaluru, Mumbai &amp; brands across India: same-day coordination during IST business hours</li>
              <li>Clean Google Drive, Frame.io, Slack, and WhatsApp review workflow with Wise, PayPal, bank transfer, Upwork, or Bitcoin/USDC</li>
            </ul>
          </div>
        </section>

        <section className="editorial-section" id="india-work" aria-labelledby="india-work-heading">
          <div className="editorial-section-head" data-reveal>
            <div>
              <p className="kicker">Recent work</p>
              <h2 id="india-work-heading">Selected international &amp; YouTube edits.</h2>
            </div>
          </div>
          <div data-reveal>
            <CaseStudyMedia media={featuredMedia} projectTitle="Freelance Video Editor in India" />
          </div>
        </section>

        <section className="editorial-section" aria-labelledby="india-faq-heading" data-reveal>
          <div className="faq-layout">
            <div className="faq-intro">
              <p className="kicker">FAQs</p>
              <h2 id="india-faq-heading">Remote hiring questions.</h2>
              <p className="faq-intro-note">
                Time zones, languages, invoicing, and overnight delivery from New Delhi.
              </p>
            </div>
            <FaqAccordion items={indiaFaqs} numbered />
          </div>
        </section>

        <nav className="service-cross-nav" aria-label="Core video editing services" data-reveal>
          <p className="project-label">Explore editing services &amp; pricing</p>
          <div className="service-study-links">
            <a className="service-pill-link" href="/services/bitcoin-crypto-video-editing">
              <span>Bitcoin &amp; Fintech Editing</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            <a className="service-pill-link" href="/services/youtube-video-editing">
              <span>YouTube Video Editing</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            <a className="service-pill-link" href="/services/short-form-video-editing">
              <span>Short-Form (Shorts &amp; Reels)</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
            <a className="service-pill-link" href="/pricing/test-edit">
              <span>Start a ${RATES.testEdit} test edit</span>
              <span aria-hidden="true"><ActionArrow /></span>
            </a>
          </div>
        </nav>

        <section className="editorial-cta-rail" aria-labelledby="india-cta-heading" data-reveal>
          <div className="editorial-cta-copy">
            <p className="kicker">Start with a test edit</p>
            <h2 id="india-cta-heading">Looking for a reliable remote video editor?</h2>
            <p>
              Book a free 30-minute call, start with a{" "}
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
