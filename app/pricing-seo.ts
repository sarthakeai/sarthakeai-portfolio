import type { Metadata } from "next";
import { findPricingPackage, pricingPackages, RATES, type FinderFormat, type FinderTuple, type PackageSlug, type PricingMode } from "./pricing-data";
import { buildUnitPriceOffer, PAYMENT_ACCEPTED, PERSON_ID, SITE_URL } from "./schema-entities";

export type CompareTableData = {
  headers: readonly { name: string; sub: string; slug: PackageSlug; featured?: boolean }[];
  rows: readonly (readonly [string, ...string[]])[];
};

export const compareTables: Record<PricingMode, CompareTableData> = {
  single: {
    headers: [
      { name: "Test Edit", sub: `$${RATES.testEdit} / sample`, slug: "test-edit" },
      { name: "Shorts & Reels", sub: `$${RATES.shortSingle} / short`, slug: "shorts" },
      { name: "YouTube & Podcast", sub: `$${RATES.longStandard}–$${RATES.longComplex}`, slug: "long-form", featured: true },
      { name: "Brand & Motion", sub: `$${RATES.brandMotionPerMin} / min`, slug: "brand-motion" },
    ],
    rows: [
      ["Best for", "Risk-free first test", "Shorts, Reels & X", "Full YouTube / interviews", "Launches & 2D intros"],
      ["Runtime", "60s or 2-min cut", "Up to 60–90s", "8–20m YT / ≤45m interview", "1–10 finished mins"],
      ["Turnaround", "1 day", "1 day", "2–3 days", "2–4 days"],
      ["2D Motion & GFX", "Matched to brief", "Captions + callouts", "Light or Heavy tier", "Full custom 2D"],
      ["AI-assisted pipeline", "Included (audio + prep)", "Included (audio + accents)", "Included (audio + AI B-roll)", "Included (2D + AI video)"],
      ["YouTube Thumbnails", "-", "-", `+$${RATES.thumbSingle} / video`, "-"],
      ["Revisions", "1 round", "2 rounds", "2 rounds", "2 rounds"],
      ["Bulk savings", "-", "10% off at 5+ clips", "10% off at 3+ videos", "Custom on 5+ mins"],
      ["Express rush", "-", `Same-day (+$${RATES.rushShort})`, `1-day (+$${RATES.rushLong})`, "Quoted on brief"],
      ["Payment terms", "Billed after scope", "Billed after scope", "50% upfront / 50% final", "50% upfront / 50% final"],
    ],
  },
  monthly: {
    headers: [
      { name: "12 Shorts Pack", sub: `$${RATES.shortMonthly * 12} / mo`, slug: "shorts-pack" },
      { name: "4-Video Retainer", sub: `$${RATES.retainerStandard * 4}–$${RATES.retainerComplex * 4} / mo`, slug: "retainer", featured: true },
      { name: "Channel Hybrid", sub: "Custom mix · -10%", slug: "hybrid" },
    ],
    rows: [
      ["Best for", "Daily/weekly Shorts", "Weekly YouTube shows", "Media brands & podcasts"],
      ["Default volume", "12 Shorts (8–30)", "4 videos (2–12)", "Custom LF + Shorts + 2D"],
      ["Per-unit savings", `$${RATES.shortMonthly}/clip (~10% off)`, `$${RATES.retainerStandard}–$${RATES.retainerComplex}/ep (-10%)`, "10% off all units"],
      ["Turnaround", "1 day per clip", "2 days · reserved slot", "Priority 1–2 day queue"],
      ["Brand motion kit", "Yes - unified style", "Yes - channel templates", "Yes - cross-platform"],
      ["AI-assisted pipeline", "Included (audio + accents)", "Included (audio + AI B-roll)", "Included (full AI + 2D stack)"],
      ["YouTube Thumbnails", "-", `+$${RATES.thumbMonthly} / ep`, `+$${RATES.thumbMonthly} / ep`],
      ["Shorts cutdowns", "Core deliverable", `Optional (+$${RATES.cutdownsMonthly}/ep)`, "Built-in hook mining"],
      ["Revisions", "2 rounds / clip", "2 rounds / video", "2 rounds / deliverable"],
      ["Flexibility", "Pause anytime", "14-day notice", "Adjust mix monthly"],
    ],
  },
};

export const pricingPageSeo = {
  title: "Video Editing Pricing: $50-$450 & Retainers | Sarthak EAI",
  description: "Transparent video editing rates: $50 paid test edit, $60/Short, $300-$450 YouTube & podcast edits, $400/min 2D motion, and 10% off monthly retainers.",
} as const;

const INDEXABLE_PLAN_SLUGS = new Set<PackageSlug>(["test-edit", "retainer"]);

const PLAN_OG_IMAGES: Partial<Record<PackageSlug, string>> = {
  "test-edit": "/og/test-edit.png",
  retainer: "/og/retainer.png",
};

export const planSeoMap: Record<PackageSlug, { title: string; description: string; serviceType: string }> = {
  "test-edit": {
    title: "Video Editor Paid Test Edit ($50, 24h) | Sarthak EAI",
    description: "Book a $50 video editor paid test edit: 1 vertical Short or 2-min YouTube cut in 24 hours with captions, SFX & 4K export. Judge pacing on your footage.",
    serviceType: "Paid Video Editing Test Edit",
  },
  shorts: {
    title: "Vertical Short-Form Edit ($60/Short) | Sarthak EAI",
    description: "Vertical 9:16 video editing for YouTube Shorts, Instagram Reels & X at $60 per Short (1-day delivery, 2 revisions, 10% off at 5+ clips).",
    serviceType: "Short-Form Video Editing",
  },
  "long-form": {
    title: "YouTube & Podcast Editing ($300-$450) | Sarthak EAI",
    description: "Full YouTube & podcast video editing: $300 Standard talking-head/interview edit or $450 Complex motion-heavy breakdown (2-3 days, 2 revisions, 4K MP4).",
    serviceType: "YouTube & Podcast Video Editing",
  },
  "brand-motion": {
    title: "Brand Intro & 2D Motion ($400/min) | Sarthak EAI",
    description: "Company introduction videos, product launch edits & custom 2D brand motion graphics at $400 per finished minute (2-4 day delivery, 2 revisions, 4K MP4).",
    serviceType: "Brand Intro & 2D Motion Graphics",
  },
  "shorts-pack": {
    title: "Monthly Shorts Editing Pack ($54/Short) | Sarthak EAI",
    description: "Monthly Shorts editing retainer: 12 vertical Shorts, Reels & X clips/mo at $54/Short ($648/mo) with unified brand captions and 1-day delivery.",
    serviceType: "Monthly Short-Form Video Editing Retainer",
  },
  retainer: {
    title: "YouTube Video Editing Retainer ($1,080/mo) | Sarthak EAI",
    description: "Dedicated monthly YouTube & podcast editing retainer: 4 episodes/mo from $1,080 ($1,620 complex), 10% off single rates, reserved weekly slots & 4K MP4.",
    serviceType: "Monthly YouTube & Podcast Editing Retainer",
  },
  hybrid: {
    title: "Full-Channel Hybrid Editing Retainer (-10%) | Sarthak EAI",
    description: "Build a monthly channel editing mix combining YouTube episodes, vertical Shorts & 2D Brand Motion at 10% off single rates with priority weekly turnaround.",
    serviceType: "Full-Channel Hybrid Video Editing Retainer",
  },
};

const UNIT_TEXT_BY_SLUG: Record<PackageSlug, { unitText: string; billingDuration?: string }> = {
  "test-edit": { unitText: "sample" },
  shorts: { unitText: "video" },
  "long-form": { unitText: "video" },
  "brand-motion": { unitText: "minute" },
  "shorts-pack": { unitText: "month", billingDuration: "P1M" },
  retainer: { unitText: "month", billingDuration: "P1M" },
  hybrid: { unitText: "month", billingDuration: "P1M" },
};

export function buildPlanMetadata(slug: PackageSlug): Metadata {
  const seo = planSeoMap[slug];
  const path = `/pricing/${slug}`;
  const ogImage = PLAN_OG_IMAGES[slug] ?? "/og/pricing.png";
  const indexable = INDEXABLE_PLAN_SLUGS.has(slug);
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: path },
    robots: {
      index: indexable,
      follow: true,
      googleBot: { index: indexable, follow: true },
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      siteName: "Sarthak EAI",
      url: path,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: seo.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [ogImage],
    },
  };
}

export function buildPlanStructuredData(slug: PackageSlug) {
  const pkg = findPricingPackage(slug) ?? pricingPackages[0];
  const seo = planSeoMap[slug];
  const url = `${SITE_URL}/pricing/${pkg.slug}`;
  const unitMeta = UNIT_TEXT_BY_SLUG[pkg.slug];
  const offers = pkg.hasComplexity && pkg.tiers
    ? [
        buildUnitPriceOffer({
          name: pkg.tiers.standard.checkoutName,
          url,
          price: pkg.tiers.standard.baseUsd,
          unitText: unitMeta.unitText,
          billingDuration: unitMeta.billingDuration,
        }),
        buildUnitPriceOffer({
          name: pkg.tiers.complex.checkoutName,
          url,
          price: pkg.tiers.complex.baseUsd,
          unitText: unitMeta.unitText,
          billingDuration: unitMeta.billingDuration,
        }),
      ]
    : pkg.baseUsd !== null
      ? [
          buildUnitPriceOffer({
            name: pkg.checkoutName,
            url,
            price: pkg.baseUsd,
            unitText: unitMeta.unitText,
            billingDuration: unitMeta.billingDuration,
          }),
        ]
      : [{ "@type": "Offer", name: pkg.checkoutName, url, availability: "https://schema.org/InStock", seller: { "@id": PERSON_ID } }];

  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Pricing", item: `${SITE_URL}/pricing` },
        { "@type": "ListItem", position: 3, name: pkg.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: pkg.checkoutName,
      serviceType: seo.serviceType,
      description: seo.description,
      url,
      provider: { "@id": PERSON_ID },
      areaServed: "Worldwide",
      paymentAccepted: PAYMENT_ACCEPTED,
      offers,
    },
  ];
}

export const pricingFaqs = [
  {
    question: "Can we start with a paid test edit before committing to a monthly retainer?",
    answer: `Yes - the $${RATES.testEdit} Paid Test Edit gives you one finished vertical Short (up to 60s) or a 2-minute YouTube sample cut delivered in 1 day so you can judge pacing, captions, and sound design on your own footage with zero lock-in.`,
  },
  {
    question: "How do you use AI in your editing workflow, and does it cost extra?",
    answer:
      "No extra cost. I don't use AI to skip the edit - I use it to bring ideas to life. Alongside Premiere Pro and After Effects, I use AI tools for custom 2D elements, original images, generated B-roll, clean dialogue, and transcript prep so your video doesn't settle for recycled stock footage. Every cut, hook, and graphic is still edited by me with no auto-editor templates. Only full standalone AI-generated commercials are quoted separately.",
  },
  {
    question: "What’s the difference between Standard and Complex YouTube edits?",
    answer: `Standard ($${RATES.longStandard}) covers clean 8–20 minute talking-head YouTube videos and interviews up to 45 minutes with tight pacing, multi-cam switching, clean titles, B-roll, and full dialogue mix (60+ minute multi-cam podcasts are scoped on brief). Complex ($${RATES.longComplex}) adds heavy retention-driven 2D motion graphics, custom data/financial diagrams, dense visual cutaways, and layered sound design.`,
  },
  {
    question: "How do monthly retainers and the 10% discount work?",
    answer:
      "Monthly retainers lock in 10% off single-project rates plus reserved weekly delivery slots and a reusable channel motion & caption kit. You can adjust volume month-to-month or pause anytime with 14 days’ notice - no long-term contracts.",
  },
  {
    question: "Can we bundle full YouTube or interview episodes with vertical Shorts clips and thumbnails?",
    answer:
      `Yes. You can add Custom YouTube Thumbnails (+$${RATES.thumbSingle}/video one-off or +$${RATES.thumbMonthly}/ep on retainer) and 3 Shorts cutdowns per episode right inside YouTube & Podcast checkout, or build a custom monthly mix inside the Channel Hybrid plan at 10% off.`,
  },
  {
    question: "How many revisions are included and how do we share feedback?",
    answer:
      "Every full project and retainer deliverable includes two structured revision rounds (1 round on Paid Test Edits and thumbnails) via time-coded Frame.io or Google Drive review links so feedback stays crisp and fast.",
  },
  {
    question: "How do international payments and invoicing work?",
    answer:
      "I work with clients across the US, UK, Europe, and worldwide via Wise, PayPal, international bank transfer, Upwork escrow, or Bitcoin / USDC. Paid Test Edits and single Shorts are billed after scope confirmation; Long-Form, Brand Motion, and retainers are 50% upfront / 50% on final delivery.",
  },
] as const;

export const finderFormats: readonly (readonly [FinderFormat, string])[] = [
  ["shorts", "Shorts / Reels / X"],
  ["long-form", "YouTube or Podcast"],
  ["brand", "Brand Intro / 2D Motion"],
  ["both", "Long-Form + Shorts"],
];

export const finderSteps: Record<FinderFormat, readonly FinderTuple[]> = {
  shorts: [
    ["s-test", "Try 1 sample first", `$${RATES.testEdit} · 1 day`, "test-edit", "single", null, "Verify pacing, captions & sound before booking a batch."],
    ["s-one", "1–4 clips (one-off)", `$${RATES.shortSingle}/clip`, "shorts", "single", null, "Pay per clip, or unlock 10% bulk savings at 5+ clips."],
    ["s-mo", "Weekly clips monthly", `$${RATES.shortMonthly}/clip · -10%`, "shorts-pack", "monthly", null, "Reserved weekly delivery with unified channel captions."],
  ],
  "long-form": [
    ["l-test", "2-min sample cut", `$${RATES.testEdit} · 1 day`, "test-edit", "single", null, "Test pacing and sound polish on your raw footage first."],
    ["l-std", "Clean talking-head / podcast", `$${RATES.longStandard}/video`, "long-form", "single", "standard", "Tight pacing, multi-cam, clean titles & audio polish."],
    ["l-cpx", "Heavy motion breakdown", `$${RATES.longComplex}/video`, "long-form", "single", "complex", "High-retention storytelling with custom 2D GFX & SFX."],
    ["l-mo", "Weekly uploads (4+/mo)", `From $${RATES.retainerStandard * 4}/mo`, "retainer", "monthly", "standard", "Save 10% with reserved weekly slots & channel motion kit."],
  ],
  brand: [
    ["b-one", "One-off intro / launch", `$${RATES.brandMotionPerMin}/min`, "brand-motion", "single", null, "Custom 2D motion graphics, diagrams & logo animation."],
    ["b-hyb", "Ongoing media + motion", "10% bundle rate", "hybrid", "monthly", null, "Combine Brand Motion with YouTube & Shorts in one slot."],
  ],
  both: [
    ["m-hyb", "Episodes + vertical clips", "10% bundle rate", "hybrid", "monthly", null, "Best value: I mine your best Shorts hooks while cutting episodes."],
    ["m-test", "Start with 1 paid test", `$${RATES.testEdit} · 1 day`, "test-edit", "single", null, "Start on one clip or sample cut, then scale into Hybrid."],
  ],
};
