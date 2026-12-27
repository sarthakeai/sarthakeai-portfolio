import { getCaseStudy, getCaseStudyPath, type CaseStudy } from "./case-study-data";
import { selectedShortFormMedia, type ProjectMedia } from "./portfolio-data";
import { HYBRID_DEFAULTS, RATES } from "./pricing-data";

export type ServiceFaq = {
  question: string;
  answer: string;
};

export type ServiceExtraSection = {
  id: string;
  kicker?: string;
  heading: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  orderedList?: readonly string[];
  table?: {
    headers: readonly string[];
    rows: readonly (readonly string[])[];
  };
  afterParagraphs?: readonly string[];
};

export type ServiceOffering = {
  slug: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  heroSummary: string;
  tags: string[];
  startingPriceLabel: string;
  startingUsd: number;
  idealFor: string[];
  deliverables: string[];
  workflow: Array<{ step: string; detail: string }>;
  craftNote: string;
  featuredCaseStudySlugs: string[];
  portraitShowcase?: boolean;
  maxPreviewMedia?: number;
  pricingSlug: string;
  pricingLabel: string;
  extraSections?: readonly ServiceExtraSection[];
  audienceType?: string;
  faqs: ServiceFaq[];
};

const hybridStartUsd = RATES.retainerStandard * HYBRID_DEFAULTS.longForm + RATES.shortMonthly * HYBRID_DEFAULTS.shorts;

export const serviceOfferings: ServiceOffering[] = [
  {
    slug: "bitcoin-crypto-video-editing",
    navLabel: "Bitcoin & Fintech Editing",
    eyebrow: "Bitcoin & fintech",
    title: "Bitcoin, Crypto & Fintech Video Editor",
    seoTitle: "Bitcoin & Fintech Video Editing Service | Sarthak EAI",
    seoDescription: "Hire a Bitcoin & fintech video editor trusted by Swan Bitcoin, Simply Bitcoin, 21st Capital, Roxom & BTC Sessions. Pay in USD, Bitcoin or USDC.",
    heroSummary: "I edit long-form YouTube interviews, daily X and Shorts clips, company introductions, and 2D brand animations for Bitcoin companies, fintech founders, and market educators worldwide.",
    tags: ["YouTube Interviews", "Daily X & Shorts", "2D Financial Diagrams", "AI Visual B-Roll"],
    startingPriceLabel: `From $${hybridStartUsd} / mo`,
    startingUsd: hybridStartUsd,
    idealFor: [
      "Bitcoin and fintech companies publishing daily X, YouTube Shorts, and Reels clips from interviews and conferences",
      "Crypto and macro podcasts turning weekly long-form episodes into clean multi-cam edits plus high-retention clips",
      "Founders and protocols launching product explanations, company introductions, and logo animations",
    ],
    deliverables: [
      "Long-form interview & podcast editing with clean layout design and pacing",
      "Vertical clips for X, YouTube Shorts, and Instagram Reels with custom captions",
      "Data-clear financial charts, custom 2D motion, and AI-assisted visual B-roll included",
      "AI dialogue cleanup, brand intros, logo stingers, and clean sound design",
    ],
    workflow: [
      { step: "01 · Raw footage & brief", detail: "Share raw interviews, talks, or scripts via Google Drive or Frame.io along with your brand guidelines." },
      { step: "02 · Story cut & motion", detail: "Tight pacing, clear financial charts, custom visuals, captions, and clean sound design." },
      { step: "03 · Fast review & delivery", detail: "Based in New Delhi, I offer overnight turnaround for US and European teams with organized revision rounds." },
    ],
    craftNote: "Editing for Bitcoin and finance audiences means actually understanding the topic instead of throwing flashy effects over a speaker. Over 2+ years delivering 30 Shorts a month for Swan Bitcoin and Simply Bitcoin - alongside work for Roxom, 21st Capital, Bitcoin Treasuries, and BTC Sessions - I've used custom 2D motion and AI-built visuals to make complex macro ideas clear and easy to watch.",
    featuredCaseStudySlugs: ["short-form-video", "21st-capital-introduction", "motion-brand-animation", "21st-capital-interview"],
    portraitShowcase: false,
    maxPreviewMedia: 3,
    pricingSlug: "hybrid",
    pricingLabel: "Channel Hybrid pricing",
    extraSections: [
      {
        id: "btc-usdc-billing",
        kicker: "Payment rails",
        heading: "Pay in Bitcoin (BTC), USDC, or USD",
        paragraphs: [
          "Most video editing agencies force Bitcoin companies through legacy billing hurdles or add surprise international wire fees. I make paying straightforward whether you run on treasury Bitcoin, stablecoins, or fiat:",
        ],
        bullets: [
          "**Accepted rails:** Bitcoin (BTC), USDC, Wise, PayPal, international bank transfer, and Upwork.",
          "**Simple billing milestones:** The [$50 Paid Test Edit](/pricing/test-edit) and single Shorts ($60/clip) are billed after scope confirmation. Long-form episodes ($300-$450), brand motion ($400/min), and [monthly retainers](/pricing/retainer) (from $972/mo, 10% off) are billed 50% upfront and 50% on final delivery.",
          "**Clean invoicing:** Clear itemized invoices sent in USD equivalent with no agency markups or hidden AI surcharges.",
        ],
      },
      {
        id: "why-specialist-bitcoin",
        kicker: "Domain literacy",
        heading: "Why Bitcoin & Fintech Teams Outgrow Generalist Editors",
        paragraphs: [
          "Generalist editors can cut jump cuts and slap auto-captions onto footage. Where they break is domain literacy. On Bitcoin, macro, and fintech channels, a single wrong ticker, sloppy chart label, or sensational meme transition quietly erodes trust with sharp buyers and institutional listeners.",
          "Having delivered ongoing work for **Swan Bitcoin**, **Simply Bitcoin**, **21st Capital**, **Roxom**, **Bitcoin Treasuries**, and **BTC Sessions** (including 2+ years cutting roughly 30 Shorts per month across Swan Bitcoin and Simply Bitcoin), I already speak the vocabulary. You do not need to waste weekly Slack threads explaining cold storage, treasury strategies, hash rate, stablecoin liquidity, or why a calm, data-clear diagram beats loud neon hype.",
        ],
        bullets: [
          "Accurate manual proofreading on financial terminology, tickers, and figures.",
          "Custom 2D charts, diagrams, and logo motion matched to your brand kit - never reused template packs.",
          "Overnight IST delivery for US and UK teams so weekly shows and rapid market commentary ship while competitors are still briefing editors.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which Bitcoin and finance brands have you edited for?",
        answer: "I have edited short-form clips, brand introductions, interviews, and motion graphics for Swan Bitcoin, Roxom, 21st Capital, Bitcoin Treasuries, Simply Bitcoin, BTC Sessions, and Zimo Media.",
      },
      {
        question: "Do you handle both long-form episodes and daily X / Shorts clips?",
        answer: "Yes. Many teams work with me on a monthly retainer that covers weekly YouTube interviews or podcasts plus a steady pipeline of vertical clips cut from those episodes for X, YouTube Shorts, and Instagram Reels.",
      },
      {
        question: "Can you match our existing brand guidelines and visual identity?",
        answer: "Yes. I build custom caption systems, lower thirds, charts, and logo animations that fit your typography, palette, and editorial tone rather than recycling generic templates.",
      },
      {
        question: "How does working across US or European time zones work?",
        answer: "Working from New Delhi (IST) gives US and UK teams an overnight workflow: you drop footage at the end of your day, and edited cuts are ready for review when you start the next morning.",
      },
    ],
  },
  {
    slug: "youtube-video-editing",
    navLabel: "YouTube Video Editing",
    eyebrow: "Long-form YouTube",
    title: "Freelance YouTube Video Editor",
    seoTitle: "YouTube Retention Video Editor (380+ Edits) | Sarthak EAI",
    seoDescription: "Hire a YouTube retention video editor for tight hooks, pacing, 2D motion & clean audio. 380+ long-form edits, $300-$450/video or $50 paid test edit.",
    heroSummary: "With 380+ long-form videos edited and my own tech YouTube channel, I shape raw footage into structured, watchable videos where pacing, visuals, and sound serve the story.",
    tags: ["Retention Pacing", "2D Motion & AI B-Roll", "Studio Audio", "Optional Thumbnails"],
    startingPriceLabel: `From $${RATES.longStandard} / video`,
    startingUsd: RATES.longStandard,
    idealFor: [
      "Tech, finance, business, and documentary YouTube creators who want stronger watch time without over-edited clutter",
      "Company YouTube channels turning founder insights, product walkthroughs, and interviews into long-term YouTube videos",
      "Creators looking for a reliable long-term editor who understands hooks, narrative structure, and publishing consistency",
    ],
    deliverables: [
      "Full narrative assembly, A-roll tightening, and retention-focused hook pacing",
      "Clean B-roll, AI-generated visual elements, and custom 2D motion graphics",
      "AI dialogue cleanup, layered SFX, and balanced music scoring",
      `4K/1080p YouTube masters plus optional Custom YouTube Thumbnail (+$${RATES.thumbSingle}, or +$${RATES.thumbMonthly} on retainer)`,
    ],
    workflow: [
      { step: "01 · Discovery & channel fit", detail: "We align on your channel voice, reference pacing, audience expectations, and upload schedule." },
      { step: "02 · Paid test edit or first cut", detail: `Start with a $${RATES.testEdit} Paid Test Edit (1 day) or a single video to verify pacing, motion taste, and audio polish.` },
      { step: "03 · Reliable weekly delivery", detail: "Predictable turnaround windows, clean Frame.io review notes, and optional Shorts cutdowns or thumbnails." },
    ],
    craftNote: "Running my own YouTube channel since 2016 taught me to think from both sides of the timeline. Between custom 2D motion and AI-built visuals, I can put on screen what the story actually needs instead of settling for recycled stock clips.",
    featuredCaseStudySlugs: ["xiaomi-13-pro-review", "21st-capital-interview", "21st-capital-introduction"],
    portraitShowcase: false,
    maxPreviewMedia: 3,
    pricingSlug: "long-form",
    pricingLabel: "YouTube editing pricing",
    extraSections: [
      {
        id: "retention-breakdown",
        kicker: "Structural editing",
        heading: "Retention-First Structural Editing Breakdown",
        paragraphs: [
          "Retention editing is not cramming a zoom, meme, and pop SFX into every second of footage. Viewers leave when an edit feels slow, confusing, or dishonest to the thumbnail promise. After 380+ long-form edits and running my own YouTube channel (@sarthakeai) since 2016, I build every timeline around four structural levers:",
        ],
        table: {
          headers: ["Retention Lever", "What Happens in the Timeline", "Viewer Problem It Prevents"],
          rows: [
            ["0-30s Hook Engineering", "Confirm the title promise immediately, drop slow greetings/logo bumpers, tease the payoff, and tighten the opening lines down to momentum.", "Early drop-off before the main story even starts."],
            ["Dead-Air & Filler Cuts", "Trim throat clears, repeated thoughts, stalled transitions, and off-topic detours while preserving natural speaker cadence and pause weight.", "Mid-video drag where viewers lose focus or hit 2x speed."],
            ["Visual Reset Cadence", "Rotate intentionally between A-roll, product/context B-roll, clean 2D spec diagrams, and AI-built visual explainers when ideas change.", "Flat, static talking-head fatigue during dense segments."],
            ["Audio & Chapter Momentum", "Level dialogue, strip room noise, shift music beds cleanly at chapter breaks, and place subtle SFX only on meaningful transitions.", "Harsh audio discomfort and unnoticed topic shifts."],
          ],
        },
        afterParagraphs: [
          "Want to inspect this structure on a real video I scripted, shot, and edited myself? Read the [Xiaomi 13 Pro YouTube review case study](/work/xiaomi-13-pro-review), or test the exact same 0-30s hook and pacing approach on 2 minutes of your own footage via the [$50 Paid Test Edit](/pricing/test-edit) (24-hour delivery).",
        ],
      },
    ],
    faqs: [
      {
        question: "What types of YouTube videos do you edit?",
        answer: "I edit long-form tech reviews, founder and brand videos, documentary-style explainers, talking-head essays, and video interviews for creators and companies worldwide.",
      },
      {
        question: "Can we start with a paid test edit before a monthly retainer?",
        answer: `Yes. You can start with a $${RATES.testEdit} Paid Test Edit (a 2-minute YouTube cut or 60s Short delivered in 1 day) to judge pacing, visuals, and sound on your own footage with zero lock-in.`,
      },
      {
        question: "How long does a long-form YouTube edit take?",
        answer: "Standard YouTube edits (8-20 min) deliver in 2 days and Complex motion-heavy breakdowns deliver in 2-3 days, with 1-day Express Rush available. Retainer clients get reserved weekly upload slots.",
      },
      {
        question: "Do you also cut YouTube Shorts and design thumbnails?",
        answer: `Yes. You can add a Custom YouTube Thumbnail (+$${RATES.thumbSingle}/video one-off or +$${RATES.thumbMonthly}/ep on retainer) and 3 vertical Shorts cutdowns per episode right inside checkout.`,
      },
    ],
  },
  {
    slug: "short-form-video-editing",
    navLabel: "Short-Form (Shorts & Reels)",
    eyebrow: "Vertical 9:16",
    title: "Short-Form Video Editor for Brands & Creators",
    seoTitle: "Short-Form Video Editor: Shorts, Reels & X | Sarthak EAI",
    seoDescription: "Human-edited Shorts, Reels & X clips at $60/clip ($54/clip monthly). 800+ vertical edits delivered for Swan Bitcoin & Roxom with 24h turnaround.",
    heroSummary: "Over 800 vertical videos edited for brands and creators across YouTube Shorts, Instagram Reels, and X - built around tight hooks, clear captions, clean cutaways, and crisp sound design.",
    tags: ["9:16 Vertical Cuts", "Custom Captions", "AI Visual Accents", "1-Day Delivery"],
    startingPriceLabel: `From $${RATES.shortSingle} / Short`,
    startingUsd: RATES.shortSingle,
    idealFor: [
      "Brands and founders turning podcasts, talks, and interviews into daily vertical content",
      "Creators scaling YouTube Shorts, Instagram Reels, and X video output without sacrificing polish",
      "Marketing teams needing a consistent visual system instead of generic auto-caption apps",
    ],
    deliverables: [
      "Clip selection and hook restructuring from long-form interviews or raw vertical takes",
      "Clean, readable custom captions designed for mobile sound-off and sound-on viewing",
      "Custom B-roll, AI visual accents, charts, and subtle 2D motion graphics",
      "AI dialogue cleanup and rhythmic sound design tailored for vertical feeds",
    ],
    workflow: [
      { step: "01 · Source selection", detail: "Send timestamps or full interviews - I identify the sharpest standalone ideas and opening hooks." },
      { step: "02 · Visual system", detail: "We establish a clean caption, framing, and cutaway style that makes your feed instantly recognizable." },
      { step: "03 · Batch delivery", detail: "Consistent weekly batches ready to post across YouTube Shorts, Instagram Reels, and X." },
    ],
    craftNote: "Good short-form editing isn't frantic flashing text - it's clarity at speed. Every clip lands the main point in the first two seconds with custom visuals and tight pacing that keep people watching to the end. Single clips are $60/clip, or $54/clip ($648/mo, 12 Shorts) on a monthly pack.",
    featuredCaseStudySlugs: ["short-form-video"],
    portraitShowcase: true,
    maxPreviewMedia: 6,
    pricingSlug: "shorts",
    pricingLabel: "Shorts & Reels pricing",
    faqs: [
      {
        question: "Can you find the best clips from our full podcasts or interviews?",
        answer: "Yes. You can either send specific timestamps or share the full episode and let me pull the strongest hooks, soundbites, and standalone moments for Shorts, Reels, and X.",
      },
      {
        question: "What platforms do you format vertical edits for?",
        answer: "I deliver 9:16 masters framed safely for YouTube Shorts, Instagram Reels, TikTok, and X (Twitter), keeping captions and visuals clear of platform UI overlays.",
      },
      {
        question: "Do you offer monthly short-form editing packages?",
        answer: `Yes. Most clients book a monthly batch (starting at 12 Shorts for $${RATES.shortMonthly * 12}/mo at $${RATES.shortMonthly}/clip, up to 30/mo) so their publishing calendar stays consistent every week.`,
      },
      {
        question: "How many short-form videos have you edited?",
        answer: "I have edited 800+ short-form videos across brands and creators, including 2+ years delivering ~30 Shorts per month for Swan Bitcoin and Simply Bitcoin alongside work for Roxom and BTC Sessions.",
      },
    ],
  },
  {
    slug: "podcast-video-editing",
    navLabel: "Podcast & Interview Editing",
    eyebrow: "Podcasts & interviews",
    title: "Podcast & Interview Video Editor",
    seoTitle: "Podcast Video Editing & Human Clipping | Sarthak EAI",
    seoDescription: "Full YouTube podcast editing ($300-$450) plus human-edited vertical clips, not AI auto-clippers. Multi-cam layouts, clean audio & 24-72h turnaround.",
    heroSummary: "Conversation-led podcast and interview editing that keeps long discussions effortless to watch - paired with custom multi-speaker layouts, clean audio, supporting visuals, and clipped Shorts.",
    tags: ["Multi-Cam & Remote", "Branded Layouts", "AI Audio Cleanup", "Shorts Cutdowns"],
    startingPriceLabel: `From $${RATES.longStandard} / ep`,
    startingUsd: RATES.longStandard,
    idealFor: [
      "Founder, finance, tech, and business video podcasts publishing weekly on YouTube",
      "Media brands producing remote or studio interviews that need clean visual framing and pacing",
      "Hosts who want one editor handling both the full episode and the short-form promo clips",
    ],
    deliverables: [
      "Multi-cam and remote interview switching, pacing trims, and smooth conversational flow",
      "Custom split-screen layouts, lower thirds, and on-screen references when visuals help the discussion",
      "AI dialogue cleanup, noise removal, balanced mix, intro/outro assembly, and chapter structure",
      `Optional vertical highlight clips and Custom YouTube Thumbnails (+$${RATES.thumbSingle}, or +$${RATES.thumbMonthly} on retainer)`,
    ],
    workflow: [
      { step: "01 · Episode upload", detail: "Upload multi-track video/audio (Riverside, SquadCast, Zoom, or studio cameras) after recording." },
      { step: "02 · Full cut & visual polish", detail: "I tighten dead air and tangents, rescue remote mic audio with AI cleanup, and add branded layouts and cutaways." },
      { step: "03 · Full episode + clips", detail: "Receive your ready-to-publish 4K YouTube episode along with optional vertical promo clips and thumbnail." },
    ],
    craftNote: "Great interview editing stays out of the way of the conversation. On episodes for 21st Capital and interview clips for Swan Bitcoin and Roxom, I cut dead air without losing personality, bringing in layouts, captions, and motion only where they make the point clearer.",
    featuredCaseStudySlugs: ["21st-capital-interview", "short-form-video"],
    portraitShowcase: false,
    maxPreviewMedia: 2,
    pricingSlug: "long-form",
    pricingLabel: "Podcast editing pricing",
    faqs: [
      {
        question: "Do you edit remote recordings like Riverside or Zoom as well as studio shoots?",
        answer: "Yes. I work with both studio multi-cam shoots and remote recordings from Riverside, SquadCast, StreamYard, and Zoom - using AI audio cleanup plus custom layouts so remote guests look and sound studio-grade.",
      },
      {
        question: "Can you deliver both the full YouTube podcast and vertical clips together?",
        answer: "Yes. Bundling the full episode with vertical Shorts cutdowns (or building a monthly Channel Hybrid plan at 10% off) is the most efficient setup because I already know the sharpest hooks from cutting the full conversation.",
      },
      {
        question: "Do you add captions, lower thirds, and visual context?",
        answer: "Yes. I design clean speaker titles, referenced articles or charts, and captions that keep viewers oriented without cluttering the screen.",
      },
    ],
  },
  {
    slug: "motion-brand-animation",
    navLabel: "Brand Intros & Motion",
    eyebrow: "Brand & 2D motion",
    title: "Brand Intro & Motion Graphics Video Editor",
    seoTitle: "Custom 2D Motion Graphics & Launch Videos | Sarthak EAI",
    seoDescription: "Custom 2D motion graphics, product launch & explainer edits at $400/min (no agency bloat or templates). Built for 21st Capital, Swan & Bitcoin brands.",
    heroSummary: "Clear company introductions, explainer diagrams, and 2D logo animations that give brands a sharp visual identity across launches, websites, and YouTube.",
    tags: ["Company Intros", "2D Logo Animation", "AI Generated Scenes", "Sound Design"],
    startingPriceLabel: `From $${RATES.brandMotionPerMin} / min`,
    startingUsd: RATES.brandMotionPerMin,
    idealFor: [
      "Companies needing a crisp 60–90 second brand introduction or product explainer for their homepage or pitch",
      "Media brands and podcasts upgrading their logo stingers, intros, and recurring motion packages",
      "Teams wanting clean 2D diagrams, original visuals, and UI/data motion paired with tight sound design",
    ],
    deliverables: [
      "Presenter-led or voiceover-led company introduction and launch videos",
      "Custom 2D logo animations, stingers, and branded lower-third packages",
      "Clean diagrams, AI-assisted visual scenes, original imagery, and typography motion",
      "Layered sound design and music pacing synced to every transition",
    ],
    workflow: [
      { step: "01 · Script & visual direction", detail: "Review your brand identity, messaging goal, and reference mood so motion fits your product." },
      { step: "02 · Styleframes & animation", detail: "Build custom 2D vector layouts, AI-assisted visual scenes, and smooth motion around the narrative." },
      { step: "03 · Sound design & final masters", detail: "Layer custom SFX and deliver web-optimized and broadcast-ready 4K exports in every needed aspect ratio." },
    ],
    craftNote: "Across brand work for 21st Capital, Bitcoin Treasuries, HashrateUp × Swan, and Swan, I combine After Effects 2D motion with custom AI visuals so every video looks built for that brand instead of pulled from a stock pack.",
    featuredCaseStudySlugs: ["21st-capital-introduction", "motion-brand-animation"],
    portraitShowcase: false,
    maxPreviewMedia: 4,
    pricingSlug: "brand-motion",
    pricingLabel: "Brand & 2D motion pricing",
    faqs: [
      {
        question: "Can you edit a presenter-led company intro video with custom motion graphics?",
        answer: "Yes. My 21st Capital brand introduction combines a live presenter with custom diagrams, clean layouts, motion graphics, and sound design to explain the company clearly in one minute.",
      },
      {
        question: "Do you create standalone logo animations and channel branding?",
        answer: "Yes. I design 2D logo animations, brand stingers, title cards, and reusable lower-third systems tailored to your brand kit.",
      },
      {
        question: "What assets do I need to provide to get started?",
        answer: "Share your logo vector files (SVG, AI, or EPS), brand fonts/colors, and any script or footage you already have. If you need help tightening the script pacing, we can shape that together on our kickoff call.",
      },
    ],
  },
  {
    slug: "tech-saas-youtube-editor",
    navLabel: "Tech & SaaS YouTube",
    eyebrow: "Tech, AI & B2B SaaS",
    title: "Tech & SaaS YouTube Video Editor",
    seoTitle: "Tech & B2B SaaS YouTube Video Editor | Sarthak EAI",
    seoDescription: "Hire a tech and B2B SaaS YouTube video editor who runs his own tech channel. $300-$450 edits, $400/min 2D motion & $50 test edit. No agency bloat.",
    heroSummary: "I edit YouTube reviews, UI walkthroughs, founder essays, and product launch videos for tech companies, AI tools, and B2B SaaS teams. Solo senior editor running his own tech channel (@sarthakeai) with flat transparent rates ($300-$450/video, $400/min motion, $1,080-$1,620/mo retainers) and a $50 paid test edit.",
    tags: ["UI Walkthroughs", "Hardware & SaaS Reviews", "2D Diagrams", "Founder Essays"],
    startingPriceLabel: `From $${RATES.longStandard} / video`,
    startingUsd: RATES.longStandard,
    audienceType: "Tech founders, AI startups, B2B SaaS marketing teams, and technology YouTube creators",
    idealFor: [
      "Tech, AI, and developer-tool startups turning Loom, OBS, or Riverside product demos into crisp YouTube videos",
      "B2B SaaS founders publishing thought-leadership essays, launch trailers, and LinkedIn-native video cutdowns",
      "Hardware and software channels seeking creator-minded pacing, clean spec comparisons, and custom 2D diagrams",
    ],
    deliverables: [
      "Hardware & software reviews: hands-on pacing, spec overlays, benchmark comparisons & balanced verdict arcs",
      "UI walkthroughs & feature launches: smooth cursor tracking, cropped zoom-ins, blurred sensitive fields & visual cues",
      "Founder essays & investor explainers: tight J/L cuts, quiet authority pacing & custom 2D motion diagrams ($400/min)",
      "Native LinkedIn (4:5) & YouTube Shorts / X (9:16) vertical cutdowns reshaped for B2B feeds",
    ],
    workflow: [
      { step: "01 · Raw screen & A-roll drop", detail: "Drop Loom, Riverside, OBS captures, or camera footage via Google Drive, Dropbox, or Frame.io." },
      { step: "02 · $50 test or direct edit", detail: "Start with a $50 Paid Test Edit (24h) to verify pacing, UI callouts, and audio polish with zero lock-in." },
      { step: "03 · Overnight IST delivery", detail: "Direct Slack and Frame.io feedback with the editor cutting your timeline - 2-3 days long-form, 1 day Shorts." },
    ],
    craftNote: "Most editors only sit behind someone else's timeline. I write, shoot, present, and edit reviews for my own technology channel (@sarthakeai), which changes how I approach every client video. I care about whether the opening 15 seconds earn minute two, not just whether the transitions look clever on a showreel.",
    featuredCaseStudySlugs: ["xiaomi-13-pro-review", "21st-capital-introduction"],
    portraitShowcase: false,
    maxPreviewMedia: 2,
    pricingSlug: "test-edit",
    pricingLabel: "Start a $50 Paid Test Edit",
    extraSections: [
      {
        id: "why-generalists-fail",
        kicker: "Product literacy",
        heading: "Why Tech, AI & B2B SaaS Channels Fail With Generalist Editors",
        paragraphs: [
          "Most freelance video editors learn their pacing from gaming, vlogs, or hyper-active entertainment channels. Put that editing style in front of a CTO, developer, or B2B buyer and two things happen fast: they mute the tab or click back to search.",
          "Technical audiences punish editors who do not understand the product. Here is what usually breaks with generalist or junior marketplace hires:",
        ],
        bullets: [
          "**No product literacy:** A generalist editor zooms into the wrong button during a software demo, leaves API keys or staging data unblurred, or cuts away right as the actual workflow payoff appears on screen.",
          "**Loud, cluttered pacing:** Whooshes every two seconds, shaky camera bounces, and rainbow captions signal low-trust hype. Technical buyers want crisp cuts, clear visual hierarchy, and room to actually read a chart or interface.",
          "**Flat, unreadable screen recordings:** Dropping raw 16:9 desktop captures onto a timeline makes UI text microscopic on laptops and phones. Effective B2B SaaS editing requires smooth camera push-ins, cursor emphasis, dimmed focus masks, and clean callouts.",
          "**Endless revision loops:** If you have to write a timestamped script telling your editor what latency, fine-tuning, ARR, or cold-storage architecture means, you are paying twice - once for the edit, and once to translate your own video.",
        ],
        afterParagraphs: [
          "I focus specifically on technical, fintech, hardware, and software storytelling. My editing job is making complex products feel effortless to follow without dumbing them down.",
        ],
      },
      {
        id: "formats-covered",
        kicker: "Formats",
        heading: "Formats Covered",
        paragraphs: [
          "Every engagement is tailored to the exact format driving your pipeline or subscriber growth:",
        ],
        bullets: [
          "**Hardware & Software Reviews:** Structured hands-on pacing, spec overlays, camera or benchmark comparisons, clean macro B-roll timing, and balanced verdict arcs.",
          "**UI Walkthroughs & Feature Launches:** Smooth cursor tracking, cropped interface zoom-ins, blurred sensitive fields, and step-by-step visual cues so prospects grasp new features in seconds.",
          "**Founder Essays & Thought Leadership:** Story-first restructuring from raw talking-head footage, tight J/L cuts, quiet authority pacing, and minimal branded typography.",
          "**Investor & Product Explainers:** Presenter-led intros and custom [2D motion graphics and explainer diagrams](/services/motion-brand-animation) at $400/min built to clarify architecture, pricing models, or market theses.",
          "**LinkedIn & Shorts Native Cutdowns:** Vertical 9:16 and 4:5 native clips reshaped specifically for B2B LinkedIn feeds, YouTube Shorts, and X - never sloppy auto-crops.",
        ],
      },
      {
        id: "creator-proof",
        kicker: "Proof",
        heading: "Proof From an Editor Who Actually Runs a Tech YouTube Channel",
        paragraphs: [
          "Three real references show how running @sarthakeai translates directly to client channels:",
        ],
        orderedList: [
          "**Owned-channel hardware review - [Xiaomi 13 Pro review case study](/work/xiaomi-13-pro-review):** Built end-to-end as both creator and editor, balancing A-roll commentary, macro product B-roll, camera comparison sequences, on-screen specs, and music shifts so technical details stay watchable through the verdict.",
          "**Financial & technical explainer - [21st Capital introduction case study](/work/21st-capital-introduction):** A one-minute presenter-led company intro pairing custom financial diagrams, crisp 2D motion graphics, and sound design to explain complex positioning quickly.",
          "**High-trust fintech roster:** Over 5 years, 380+ long-form videos, and 800+ vertical Shorts delivered for Swan Bitcoin, Simply Bitcoin, Roxom, 21st Capital, Bitcoin Treasuries, BTC Sessions, and Zimo Media.",
        ],
      },
      {
        id: "saas-agency-comparison",
        kicker: "Pricing vs agencies",
        heading: "Transparent Pricing vs. B2B SaaS Video Agencies",
        paragraphs: [
          "B2B video agencies routinely hide pricing behind discovery calls and lock startups into $2,500-$5,000+/month retainers (and full mid-market content studios reach far higher) before you even see a cut. Here is how my solo senior rates compare directly:",
        ],
        table: {
          headers: ["Package / Deliverable", "Sarthak EAI (Direct)", "Typical B2B Video Agency", "Turnaround"],
          rows: [
            ["Paid Test Edit", "$50 flat (1 Short or 2-min YouTube cut)", "Rarely offered; sales call + 3-month minimum", "1 day (24h)"],
            ["Standard YouTube / Demo Edit", "$300/video (clean pacing, UI callouts, audio, captions)", "~$750+/video inside agency retainers", "2 days"],
            ["Complex Motion-Heavy Edit", "$450/video (heavier 2D diagrams, layered B-roll, storytelling)", "~$1,100+/video inside agency retainers", "2-3 days"],
            ["Custom 2D Motion / Launch Video", "$400/min (brand intros, product explainers, diagrams)", "$1,000-$5,000+/min", "2-4 days"],
            ["Short-Form / LinkedIn Cutdowns", "$60/clip ($54/clip monthly)", "$100-$150+/clip", "1 day (24h)"],
            ["Monthly Retainer (4 videos/mo)", "$1,080/mo Std / $1,620/mo Complex (-10%)", "$2,500-$5,000+/mo", "Reserved weekly slots"],
            ["Custom YouTube Thumbnails", "+$25/video one-off / +$20/ep monthly", "Often billed separately or bundled at $4k+ tiers", "With review cut"],
          ],
        },
        afterParagraphs: [
          "Monthly retainers also cover flexible [Hybrid bundles starting from $972/mo (-10%)](/pricing/retainer) when you want a mix of long-form episodes plus LinkedIn and Shorts cutdowns. You can pay via Wise, PayPal, bank transfer, Upwork, Bitcoin (BTC), or USDC. Use the [free Editing Cost Calculator](/tools/editing-cost-calculator) to compare your exact mix against DIY founder hours and agency quotes.",
        ],
      },
      {
        id: "ai-assisted-diagrams",
        kicker: "Workflow",
        heading: "AI-Assisted Custom Diagrams, Mockups & Audio Cleanup Included",
        paragraphs: [
          "I edit in Premiere Pro and After Effects, and I pair them with AI tools where they legitimately raise visual clarity - never to replace editing judgment. Custom 2D diagrams, original explanatory imagery, clean screen mockups, generated B-roll when stock clips look fake, and AI-assisted dialogue cleanup are built straight into every rate above with zero add-on fees.",
          "You talk directly to the editor cutting your timeline in Slack or email, review time-coded cuts in Frame.io, and drop raw assets via Google Drive or Dropbox. Because I work from New Delhi (IST), US, UK, and European SaaS teams upload footage at the end of their day and review finished cuts the next morning.",
        ],
      },
    ],
    faqs: [
      {
        question: "How is a tech or B2B SaaS YouTube editor different from a regular YouTube editor?",
        answer: "Tech and B2B SaaS videos depend on product comprehension, clean UI zoom-ins, sensitive-data blurring, readable charts, and restrained pacing that holds technical buyers. Generalist editors often overuse hype transitions or miss the real screen action, forcing extra revision rounds from your product marketing team.",
      },
      {
        question: "Do you accept raw Loom, Riverside, or OBS screen recordings?",
        answer: "Yes. Send raw screen captures alongside your camera A-roll through Google Drive, Dropbox, or Frame.io. I sync, crop, smooth out static pauses, zoom cleanly into active UI elements, and polish dialogue audio so browser-recorded demos feel studio-grade.",
      },
      {
        question: "Can you turn one B2B YouTube video into LinkedIn and Shorts clips?",
        answer: "Yes. Many founders run a Hybrid monthly retainer (from $972/mo, -10%) that delivers long-form YouTube episodes plus native 9:16 or 4:5 vertical cutdowns styled for LinkedIn, YouTube Shorts, and X.",
      },
      {
        question: "What if my launch video needs heavy 2D product explainer animation?",
        answer: "Dedicated brand intros, launch trailers, and custom 2D explainer sequences are priced transparently at $400/minute (2-4 day delivery), compared to $1,000-$5,000+/minute at typical SaaS motion agencies. For lighter diagrams mixed into talking-head videos, the $450 Complex long-form tier covers most needs.",
      },
      {
        question: "Do you sign NDAs for unreleased software features or pre-launch demos?",
        answer: "Yes. Standard mutual NDAs are completely fine before you share unreleased dashboards, roadmaps, or pre-launch product footage. Contact me directly at work@sarthakeai.com or start through the $50 Paid Test Edit page.",
      },
    ],
  },
];

export function getServiceOffering(slug: string) {
  return serviceOfferings.find((service) => service.slug === slug);
}

export function getServiceMedia(service: ServiceOffering): ProjectMedia[] {
  if (service.portraitShowcase) {
    return selectedShortFormMedia.slice(0, service.maxPreviewMedia ?? 6);
  }
  const seen = new Set<string>();
  const collected: ProjectMedia[] = [];
  for (const studySlug of service.featuredCaseStudySlugs) {
    const study = getCaseStudy(studySlug);
    if (!study) continue;
    for (const item of study.media) {
      if (item.width < item.height) continue;
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      collected.push(item);
      if (collected.length >= (service.maxPreviewMedia ?? 3)) return collected;
    }
  }
  return collected;
}

export function getServiceCaseStudies(service: ServiceOffering): Array<{ study: CaseStudy; href: string }> {
  return service.featuredCaseStudySlugs.flatMap((slug) => {
    const study = getCaseStudy(slug);
    return study ? [{ study, href: getCaseStudyPath(study.slug) }] : [];
  });
}

export function getServicePathForCaseStudy(caseStudySlug: string): { slug: string; label: string; pricingSlug: string; pricingLabel: string } {
  switch (caseStudySlug) {
    case "short-form-video":
    case "shorts":
      return { slug: "short-form-video-editing", label: "Short-Form Video Editing", pricingSlug: "shorts", pricingLabel: "Shorts & Reels pricing" };
    case "xiaomi-13-pro-review":
      return { slug: "youtube-video-editing", label: "YouTube Video Editing", pricingSlug: "long-form", pricingLabel: "YouTube editing pricing" };
    case "21st-capital-interview":
      return { slug: "podcast-video-editing", label: "Podcast & Interview Editing", pricingSlug: "long-form", pricingLabel: "Podcast editing pricing" };
    case "21st-capital-introduction":
    case "motion-brand-animation":
      return { slug: "motion-brand-animation", label: "Brand Intro & Motion Graphics", pricingSlug: "brand-motion", pricingLabel: "Brand & 2D motion pricing" };
    default:
      return { slug: "youtube-video-editing", label: "Video Editing Services", pricingSlug: "long-form", pricingLabel: "video editing pricing" };
  }
}
