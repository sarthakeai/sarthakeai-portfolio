import { getCaseStudy, getCaseStudyPath, type CaseStudy } from "./case-study-data";
import { selectedShortFormMedia, type ProjectMedia } from "./portfolio-data";
import { HYBRID_DEFAULTS, RATES } from "./pricing-data";

export type ServiceFaq = {
  question: string;
  answer: string;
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
  faqs: ServiceFaq[];
};

const hybridStartUsd = RATES.retainerStandard * HYBRID_DEFAULTS.longForm + RATES.shortMonthly * HYBRID_DEFAULTS.shorts;

export const serviceOfferings: ServiceOffering[] = [
  {
    slug: "bitcoin-crypto-video-editing",
    navLabel: "Bitcoin & Fintech Editing",
    eyebrow: "Bitcoin & fintech",
    title: "Bitcoin, Crypto & Fintech Video Editor",
    seoTitle: "Bitcoin & Crypto Video Editor for Brands | Sarthak Sharma",
    seoDescription: "Hire a Bitcoin & fintech video editor trusted by Swan Bitcoin, Roxom, 21st Capital, Bitcoin Treasuries and BTC Sessions across YouTube, Shorts & motion.",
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
    seoTitle: "Freelance YouTube Video Editor for Hire | Sarthak Sharma",
    seoDescription: "Hire a freelance YouTube video editor with 380+ long-form videos edited. Story-driven pacing, 2D motion graphics & sound design for creators and brands.",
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
    seoTitle: "Short-Form Video Editor (Shorts, Reels & X) | Sarthak Sharma",
    seoDescription: "Hire a short-form video editor with 800+ vertical edits delivered for Swan Bitcoin, Roxom & creators. Sharp hooks, clean captions, motion & sound design.",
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
    craftNote: "Good short-form editing isn't frantic flashing text - it's clarity at speed. Every clip lands the main point in the first two seconds with custom visuals and tight pacing that keep people watching to the end.",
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
    seoTitle: "Podcast & Interview Video Editor for Hire | Sarthak Sharma",
    seoDescription: "Hire a podcast and interview video editor for full YouTube episodes and vertical social clips. Clean multi-cam pacing, captions, layout design and sound polish.",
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
    seoTitle: "Brand Intro & 2D Motion Graphics Editor | Sarthak Sharma",
    seoDescription: "Freelance editor for company intros, 2D motion graphics, explainer diagrams & logo animations. Trusted by 21st Capital, Swan Bitcoin & Bitcoin Treasuries.",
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
