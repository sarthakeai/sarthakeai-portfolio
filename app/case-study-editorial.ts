export type CaseStudyEditorial = {
  seoTitle: string;
  seoDescription: string;
  publishedDate: string;
  supportingCopy: string;
  editorialBreakdown: string;
  craftHighlights: string[];
};

const caseStudyEditorialBySlug: Record<string, CaseStudyEditorial> = {
  "short-form-video": {
    seoTitle: "Short-Form Video Portfolio (Shorts & Reels) | Sarthak EAI",
    seoDescription: "16 vertical short-form edits by Sarthak Sharma for Swan Bitcoin and Roxom. Retention hooks, clean captions, visual cutaways, 2D motion and sound design.",
    publishedDate: "2026-06-15T00:00:00Z",
    supportingCopy: "Built from 2+ years delivering ~30 Shorts per month for Swan Bitcoin and Simply Bitcoin alongside Roxom social clips. Source interviews and talks are shaped into focused edits through tighter pacing, clear captions, visual cutaways, motion graphics and sound design.",
    editorialBreakdown: "Across Bitcoin and macro interviews, viewers on X, YouTube Shorts, and Instagram Reels decide in the first two seconds whether to keep watching. Each clip is restructured around a single sharp thesis, pairing crisp AI-assisted dialogue cleanup with editorial typography, contextual B-roll, and subtle sound cues that reinforce key arguments without visual clutter.",
    craftHighlights: [
      "Re-cut long-form interviews and talks into standalone 30–60 second vertical narratives",
      "Designed readable, safe-zone-aware caption styles built for sound-off mobile feeds",
      "Integrated charts, headlines, and Bitcoin/macro visual cutaways to clarify complex ideas",
      "Mixed voice clarity, subtle SFX transitions, and music pacing for high completion rates",
    ],
  },
  "21st-capital-introduction": {
    seoTitle: "Brand Introduction Video Editing Case Study | Sarthak Sharma",
    seoDescription: "One-minute company intro edited by Sarthak Sharma for 21st Capital with presenter-led pacing, financial diagrams, 2D motion graphics and sound design.",
    publishedDate: "2026-05-10T00:00:00Z",
    supportingCopy: "The one-minute edit combines a presenter-led explanation with diagrams, considered layouts, supporting motion and sound design to introduce the company clearly.",
    editorialBreakdown: "Company introduction videos have to build trust fast. Rather than crowding the frame with stock templates, the pacing stays anchored to the presenter while custom vector diagrams and clean motion graphics enter only at the exact beat a concept needs visual clarity - ideal for fintech, Bitcoin, and B2B founders introducing their product.",
    craftHighlights: [
      "Structured a tight 60-second narrative tailored for homepage and social brand introductions",
      "Built custom 2D explainer diagrams and clean layouts matched to brand typography",
      "Balanced presenter dialogue with clean sound design accents on every visual transition",
      "Delivered crisp web-ready masters designed to convert first-time visitors quickly",
    ],
  },
  "xiaomi-13-pro-review": {
    seoTitle: "YouTube Long-Form Video Editing Case Study | Sarthak Sharma",
    seoDescription: "Hands-on Xiaomi 13 Pro YouTube tech review created and edited by Sarthak Sharma. Narrative pacing, B-roll rhythm, 2D motion graphics and sound design.",
    publishedDate: "2024-06-15T00:00:00Z",
    supportingCopy: "Created for my own technology channel, the project brings together the responsibilities of both video editor and creator: shaping the story, presenting the hands-on experience and finishing the video with motion graphics and sound design.",
    editorialBreakdown: "Editing for my own YouTube channel shapes how I edit for client channels: every section has to earn the viewer's next minute. In this Xiaomi 13 Pro review, product B-roll, camera sample comparisons, on-screen specs, and music shifts work together so technical details feel engaging and effortless to follow from the opening hook to the final verdict.",
    craftHighlights: [
      "Paced A-roll commentary and macro product B-roll around natural story chapters",
      "Designed clean on-screen callouts and comparison layouts for quick visual scanning",
      "Layered subtle whooshes, room tone, and music transitions to maintain momentum",
      "Built with real YouTube creator instincts for opening hooks and audience retention",
    ],
  },
  "motion-brand-animation": {
    seoTitle: "2D Motion & Logo Animation Portfolio | Sarthak Sharma",
    seoDescription: "2D brand motion graphics and logo animations by Sarthak Sharma for Bitcoin Treasuries, HashrateUp × Swan and Swan. Custom identity motion and sound design.",
    publishedDate: "2026-06-01T00:00:00Z",
    supportingCopy: "The selected work brings together logo animation, brand motion, editing and sound design across three distinct visual identities.",
    editorialBreakdown: "Strong brand motion turns a static logo into a memorable signature across YouTube intros, podcasts, and social videos. Each animation in this set - for Bitcoin Treasuries, HashrateUp × Swan, and Swan - was designed around each brand's shapes, pacing, and sound so it feels custom-built rather than pulled from a generic preset pack.",
    craftHighlights: [
      "Custom 2D logo animation and reveal timing tailored to three distinct brand identities",
      "Clean geometric curves, smooth easing, and sharp typographic rhythm",
      "Layered custom sound design hits and textures to give each animation physical weight",
      "Delivered reusable broadcast and YouTube intro/outro masters with clean alpha options",
    ],
  },
  "21st-capital-interview": {
    seoTitle: "Podcast & Interview Editing Case Study | Sarthak Sharma",
    seoDescription: "Long-form podcast and interview editing by Sarthak Sharma for 21st Capital. Conversational pacing, multi-speaker layouts, captions and supporting motion.",
    publishedDate: "2026-04-20T00:00:00Z",
    supportingCopy: "The edit keeps the conversation direct and easy to follow, supported by captions, layout design and motion graphics where they help the presentation.",
    editorialBreakdown: "Long-form interviews lose viewers when the video feels static or cluttered. Here, clean multi-speaker framing, tight trims around filler pauses, readable captions, and clear on-screen visuals keep viewers focused on the ideas - while creating natural highlight moments ready to clip into vertical Shorts.",
    craftHighlights: [
      "Tightened conversational flow while preserving authentic tone and speaker energy",
      "Structured multi-speaker layout framing and clean lower thirds",
      "Added clean captions and supporting visuals only where they made a point clearer",
      "Built to watch cleanly on YouTube and clip easily into vertical Shorts and X posts",
    ],
  },
};

export function getCaseStudyEditorial(slug: string): CaseStudyEditorial {
  return caseStudyEditorialBySlug[slug] ?? caseStudyEditorialBySlug["short-form-video"];
}
