export type GuideSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  callout?: {
    label: string;
    text: string;
  };
};

export type GuideArticle = {
  slug: string;
  eyebrow: string;
  title: string;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  publishedDate: string;
  readTime: string;
  relatedServiceSlugs: string[];
  sections: GuideSection[];
  faqs: { question: string; answer: string }[];
};

export const guideArticles: GuideArticle[] = [
  {
    slug: "how-to-hire-a-youtube-video-editor",
    eyebrow: "Hiring guide · Long-form & retention",
    title: "How to Hire a YouTube Video Editor (Checklist & Red Flags)",
    shortTitle: "How to Hire a YouTube Video Editor",
    seoTitle: "How to Hire a YouTube Video Editor: Checklist & Red Flags",
    seoDescription:
      "A practical checklist for hiring a freelance YouTube video editor - what to test, how to judge pacing and retention, and red flags to avoid.",
    summary:
      "Most hiring mistakes happen because founders judge flashy transitions instead of story clarity, pacing, and reliable turnaround. Here is the exact process that works across 380+ long-form edits.",
    publishedDate: "2026-12-20",
    readTime: "6 min read",
    relatedServiceSlugs: ["youtube-video-editing", "bitcoin-crypto-video-editing"],
    sections: [
      {
        id: "define-your-format",
        heading: "1. Start with your format, not software names",
        paragraphs: [
          "Founders often open a job post asking for Premiere Pro, After Effects, and DaVinci Resolve. Tools rarely decide whether viewers stay past minute three. Format specialization does.",
          "An editor who cuts gaming montages builds completely different instincts from someone who edits founder interviews, financial explainers, or tech reviews. Before reaching out to anyone, write down your real format: average raw footage length, final runtime, publishing cadence, and 2–3 reference videos whose pacing you actually enjoy watching.",
        ],
        bullets: [
          "Talking-head & creator essays need tight A-roll cuts, clean pauses, and natural B-roll - not constant zooming.",
          "Podcasts and interviews require multi-cam switching, audio polish, and visual proof only when a chart, quote, or reference adds clarity.",
          "Brand and fintech videos require accurate terminology, calm typography, and clean 2D diagrams that earn trust.",
        ],
      },
      {
        id: "evaluate-portfolios",
        heading: "2. What to actually look for in an editor’s portfolio",
        paragraphs: [
          "Skip 30-second hyper-cut showreels with loud trap music. A sizzle reel hides how an editor handles a real 15-minute video where the speaker rambles or repeats a point twice.",
          "Instead, watch two full published videos or uninterrupted 90-second segments and audit four fundamentals:",
        ],
        bullets: [
          "First 15 seconds: Does the opening hook immediately establish stakes and cut preamble, or does it stall behind a slow logo?",
          "Audio discipline: Is voice volume consistent, room hum cleaned up, and music tucked under dialogue without fighting the speaker?",
          "Visual restraint: Do text overlays, charts, and B-roll reinforce the sentence being spoken, or are they slapped on every three seconds out of habit?",
          "Rhythm and breathing room: Great editors know when to leave a beat of silence after an important idea instead of cutting every breath.",
        ],
      },
      {
        id: "paid-test-edit",
        heading: "3. Always run a scoped paid test edit",
        paragraphs: [
          "Free test edits filter out experienced editors who already have paying clients - leaving you with beginners or template mills. A small, paid test edit solves both sides fairly: you see real results on your own footage, and the editor puts in full effort.",
          "Keep the test realistic. Send 3 to 5 minutes of raw footage (or one short segment from a recent episode), your brand colors/fonts if you have them, and a 5-bullet brief describing the target viewer. Do not micromanage every cut - you want to see the editor’s own editorial judgment.",
        ],
        callout: {
          label: "Practical tip",
          text: "Grade the test edit on two axes: creative judgment on Draft 1, and how cleanly the editor handles one round of time-coded feedback. Communication speed and accuracy predict long-term fit better than anything else.",
        },
      },
      {
        id: "red-flags",
        heading: "4. Five red flags before signing a monthly retainer",
        paragraphs: [
          "Even a solid portfolio can hide workflow problems that break down once you publish every week. Watch closely for these warning signs during your discovery call and trial:",
        ],
        bullets: [
          "No questions about your audience or goal: If they only ask for the Drive link and never ask who watches your channel, expect generic cuts.",
          "Over-editing to prove effort: Excessive whooshes, bouncing emojis, and mismatched stock clips hurt retention on serious creator and B2B channels.",
          "Vague delivery windows: A reliable editor commits to specific turnaround times (for example, 1 day for Shorts and 2–3 days for long-form).",
          "Subcontracting without telling you: Ask directly if the person on your call is the person editing your timeline.",
          "Messy handoff habits: Missing audio mix balance, wrong export ratios, or unlabeled versions waste hours of your week.",
        ],
      },
      {
        id: "onboarding-checklist",
        heading: "5. The 10-minute onboarding kit that doubles edit quality",
        paragraphs: [
          "Once you pick an editor, a tiny shared folder removes 80% of revision rounds in month one. Put these five items in one pinned Google Drive or Notion folder:",
        ],
        bullets: [
          "Brand kit: logos (SVG/PNG), primary font files, hex colors, and preferred caption styling.",
          "3 ‘gold standard’ reference links with 1 sentence each explaining what you like.",
          "A short ‘do not do’ list (e.g., no generic stock crypto coins, no loud meme sound effects).",
          "Raw footage naming convention plus where B-roll, screen recordings, and music live.",
          "A single review channel (Frame.io or Google Drive timestamped notes) so feedback never gets buried across DMs and email.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should I hire a full-time in-house editor or a freelance video editor first?",
        answer:
          "Unless you publish 4+ complex long-form videos every week, a dedicated freelance editor on a monthly retainer gives you consistent senior quality without payroll overhead, management time, or downtime between shoots.",
      },
      {
        question: "How long should a paid test edit be?",
        answer:
          "For YouTube long-form, a 2–4 minute opening segment (including hook, pacing, and one visual explainer moment) is plenty to evaluate story judgment. For short-form, test 2–3 clips from the same raw episode.",
      },
      {
        question: "Can a remote editor in another time zone work smoothly with a US or European channel?",
        answer:
          "Yes - often faster than local hiring. Working from New Delhi with US and European teams lets you upload raw footage at the end of your workday and wake up to a finished review cut.",
      },
    ],
  },
  {
    slug: "video-editing-pricing-and-retainers",
    eyebrow: "Pricing & scopes · Commercial guide",
    title: "YouTube & Short-Form Video Editing Pricing: Test Edits, Per-Video vs Retainers",
    shortTitle: "Video Editing Pricing & Retainers Guide",
    seoTitle: "Video Editing Pricing: Test Edits, Projects & Retainers",
    seoDescription:
      "What drives YouTube, podcast, and Shorts video editing pricing - and how to pick between a $50 test edit, per-project rates, or -10% monthly retainers.",
    summary:
      "Why two 10-minute videos can take 4 hours or 20 hours to edit - and how brands and creators choose the cleanest billing structure without wasting budget.",
    publishedDate: "2026-12-25",
    readTime: "6 min read",
    relatedServiceSlugs: ["youtube-video-editing", "short-form-video-editing", "podcast-video-editing"],
    sections: [
      {
        id: "what-drives-cost",
        heading: "1. What actually determines video editing cost",
        paragraphs: [
          "The most common mistake when budgeting for a video editor is pricing purely by finished runtime. Two 10-minute YouTube videos can require completely different editing effort depending on raw footage ratio, narrative clarity, and custom motion work.",
          "In real production workflows, five factors move scope up or down:",
        ],
        bullets: [
          "Raw-to-final footage ratio: Cutting 90 minutes of unscripted conversation down to a tight 12-minute episode takes far more editorial assembly than editing a crisp 18-minute scripted take.",
          "Motion graphics & visual explainers: Simple lower thirds and B-roll take hours; custom 2D diagrams, financial charts, and brand animations add dedicated design and keyframe time.",
          "Audio & multi-cam complexity: Single clean mic footage mixes fast; multi-guest remote podcasts with echo, cross-talk, and camera syncing require careful cleanup.",
          "Caption & repurposing density: Turning one episode into 10–15 custom-captioned vertical clips with unique hooks requires clip mining plus vertical reframing.",
          "Turnaround urgency: Standard 1-day Shorts and 2–3 day long-form turnarounds keep costs predictable; same-day or 1-day long-form express rush requires reserved priority capacity.",
        ],
      },
      {
        id: "three-models",
        heading: "2. Comparing the three ways to hire an editor",
        paragraphs: [
          "Whether you are launching a founder channel or scaling an established Bitcoin or tech media brand, nearly every productive editing partnership uses one of three structures (all rates below match my live Pricing page):",
        ],
        table: {
          headers: ["Engagement Model", "Published Rate", "Turnaround", "Main Advantage"],
          rows: [
            ["Paid Test Edit", "$50 / sample (60s Short or 2-min YouTube cut)", "1 day", "Low-risk proof of pacing, captions, and sound on your footage"],
            ["Per-Project / One-Off", "$60/Short · $300–$450 YouTube · $400/min 2D Motion", "1–4 days", "Fixed deliverable scope with 2 revision rounds and clear pricing"],
            ["Monthly Retainer (-10%)", "$54/Short · $1,080–$1,620/mo (4 eps) · Custom Hybrid", "1–2 days · reserved slots", "10% off single rates, unified brand motion kit, pause anytime"],
          ],
        },
      },
      {
        id: "why-retainers-win",
        heading: "3. Why retainers outperform per-video hiring for weekly channels",
        paragraphs: [
          "Per-video pricing works well for one-off launch videos or occasional brand announcements. Once a channel publishes weekly, negotiating individual quotes and re-briefing style details every Monday slows down your whole publishing calendar.",
          "On a monthly retainer, your editor builds reusable brand motion templates, learns your pacing instincts, memorizes what jokes or tangents you always cut, and reserves predictable turnaround windows every week. By month two, revision rounds usually drop in half.",
        ],
        callout: {
          label: "How I work with new clients",
          text: "Nearly every long-term retainer I run starts with a $50 Paid Test Edit delivered in 1 day. Once we confirm pacing, captions, and workflow on your own footage, we lock in a -10% monthly output rhythm that fits your publishing schedule.",
        },
      },
      {
        id: "get-accurate-quote",
        heading: "4. How to get an accurate editing quote in 24 hours",
        paragraphs: [
          "If you want a straight, realistic quote instead of vague ranges, include four details when you reach out to an editor:",
        ],
        bullets: [
          "Format and monthly volume (e.g., 4 long-form YouTube videos + 12 vertical Shorts/X clips per month).",
          "Typical raw footage length and whether videos are scripted, talking-head, or multi-guest interviews.",
          "1–2 links showing the exact style and motion-graphics level you want.",
          "Your ideal weekly upload days and turnaround expectation.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you charge per hour or per project / retainer?",
        answer:
          "I quote per project (for test edits, company intros, and standalone videos) or as a predictable monthly retainer for ongoing channels - never unpredictable hourly billing.",
      },
      {
        question: "Are revisions included in the quote?",
        answer:
          "Yes. Every project includes structured revision rounds using time-coded comments so pacing, captions, graphics, and sound match your exact bar.",
      },
      {
        question: "Can we bundle long-form YouTube editing and short-form clips together?",
        answer:
          "Yes - bundling long-form episodes with vertical Shorts, Reels, and X clips is the most efficient setup because I already know the strongest moments from cutting the full episode.",
      },
    ],
  },
  {
    slug: "repurpose-bitcoin-podcast-into-shorts",
    eyebrow: "Bitcoin & fintech playbook · Short-form distribution",
    title: "How to Turn One 60-Minute Bitcoin Podcast Into 15 High-Retention X & Shorts Clips",
    shortTitle: "Repurpose Bitcoin Podcasts Into X & Shorts Clips",
    seoTitle: "Turn a 60-Minute Bitcoin Podcast Into 15 X & Shorts Clips",
    seoDescription:
      "The editorial workflow used across Bitcoin & fintech media to mine hooks, design readable captions, and cut 15 high-retention vertical clips per episode.",
    summary:
      "Raw podcast clips with auto-captions get scrolled past in one second on X and YouTube Shorts. Here is the exact editorial system behind high-retention Bitcoin and macro clips.",
    publishedDate: "2026-12-20",
    readTime: "7 min read",
    relatedServiceSlugs: ["bitcoin-crypto-video-editing", "short-form-video-editing", "podcast-video-editing"],
    sections: [
      {
        id: "why-raw-clips-fail",
        heading: "1. Why auto-clipped podcast excerpts die on X and Shorts",
        paragraphs: [
          "Across Bitcoin and macro media - whether on X, YouTube Shorts, or Instagram Reels - viewers decide inside the first two seconds whether a clip respects their time. Automated AI clippers usually grab a random 45-second slice that starts mid-thought with 'Yeah, so like I was saying earlier...'",
          "In a full 60-minute interview, listeners already gave you context. In a cold social feed, nobody knows who the guest is or what question was asked. A clip only works when it is re-edited as a complete micro-argument.",
        ],
      },
      {
        id: "clip-mining-framework",
        heading: "2. Mining 12–15 standalone moments from one hour of conversation",
        paragraphs: [
          "When cutting episodes and vertical social packages for Bitcoin and finance teams (like Swan Bitcoin, Roxom, and 21st Capital), clip selection starts during the editorial pass - not after the episode is forgotten. Look for four repeatable moment types:",
        ],
        bullets: [
          "Contrarian thesis clips (25–45s): One bold claim backed immediately by a concrete number or historical example.",
          "Macro or technical explainers (35–60s): Clear breakdowns of custody, treasury strategy, monetary policy, or market structure that benefit from a simple on-screen chart.",
          "Founder / operator lessons (30–50s): Personal stories or mistakes with an unmistakable takeaway.",
          "Host-guest pushback (20–45s): Natural tension or rapid back-and-forth exchanges where visual speaker switching amplifies the debate.",
        ],
      },
      {
        id: "rebuilding-the-hook",
        heading: "3. Re-engineering the first 3 seconds without clickbait",
        paragraphs: [
          "The cleanest way to raise completion rate without changing what the guest meant is tight structural trimming. Cut filler greetings, trim slow wind-ups, and - when a guest delivers their sharpest line at second 38 - test opening with that 3-second hook before letting them explain the reasoning.",
          "Pair that opening sentence with a crisp, 3–5 word headline frame or clean visual cue so sound-off scrollers on X instantly understand the topic before tapping audio on.",
        ],
        callout: {
          label: "Retention rule for finance & Bitcoin clips",
          text: "Serious audiences bounce off hyper-saturated 'hormozi-style' bouncy captions. Clean typography, generous safe-zone margins, accurate financial spelling (sats, hash rate, self-custody, basis points), and subtle sound cues outperform noisy effects every time.",
        },
      },
      {
        id: "visual-system",
        heading: "4. Platform-safe framing, captions, and charts",
        paragraphs: [
          "A single vertical master can perform across X, YouTube Shorts, and Instagram Reels only if the safe zones are respected from frame one:",
        ],
        bullets: [
          "Keep captions inside the center-lower safe zone - never buried behind YouTube Shorts titles, Reels buttons, or X progress bars.",
          "Use clean 2-up split screens for guest/host exchanges rather than jarring jump cuts every two words.",
          "Bring in clean charts, headlines, tweets, or simple 2D motion callouts only when a data point needs visual anchoring.",
          "Clean dialogue audio first: level both speakers evenly so viewers never have to adjust phone volume mid-clip.",
        ],
      },
      {
        id: "weekly-cadence",
        heading: "5. Turning one weekly recording into daily distribution",
        paragraphs: [
          "One 60-minute weekly podcast recorded on Monday can fuel your entire content calendar without extra filming time: one full YouTube episode mid-week plus 10–15 hand-picked vertical clips spaced across X, Shorts, and Reels over the next two weeks.",
          "Because the same editor shapes both the long-form interview and the vertical clips, brand fonts, pacing, and narrative continuity stay tight across every platform.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many good Shorts can realistically come from one 60-minute interview?",
        answer:
          "Most strong 45–60 minute Bitcoin or founder interviews yield 8 to 15 genuinely standalone clips. Pushing past 15 usually forces weak filler segments that lower channel engagement.",
      },
      {
        question: "Do X videos need different editing than YouTube Shorts and Reels?",
        answer:
          "X viewers frequently watch the first few seconds muted in-feed, so clean opening headlines, strong visual context, and accurate non-distracting captions matter even more. Properly safe-zoned 9:16 exports perform smoothly across all three platforms.",
      },
      {
        question: "Do you handle clip selection yourself or do we need to send timestamps?",
        answer:
          "Either works. Many clients send the full raw episode and let me pull the strongest hooks and timestamps; others share favorite moments and I shape them into finished vertical edits.",
      },
    ],
  },
  {
    slug: "freelance-video-editor-vs-agency",
    eyebrow: "Decision guide · Creators & brands",
    title: "Freelance Video Editor vs Video Editing Agency: What Fits Creators & Brands?",
    shortTitle: "Freelance Editor vs Video Editing Agency",
    seoTitle: "Freelance Video Editor vs Video Editing Agency (Guide)",
    seoDescription:
      "Compare hiring a dedicated freelance video editor vs a subscription editing agency across consistency, turnaround, communication, motion craft & budget.",
    summary:
      "Subscription agencies promise 'unlimited edits' for one flat fee, while dedicated freelance editors work directly on your brand. Here is an honest look at when each option actually makes sense.",
    publishedDate: "2026-12-20",
    readTime: "5 min read",
    relatedServiceSlugs: ["youtube-video-editing", "motion-brand-animation", "short-form-video-editing"],
    sections: [
      {
        id: "side-by-side",
        heading: "1. Side-by-side comparison: dedicated freelancer vs agency",
        paragraphs: [
          "Both options solve real problems, depending on your bottleneck. Before choosing, compare how the day-to-day workflow actually feels after week three:",
        ],
        table: {
          headers: ["Dimension", "Dedicated Freelance Editor", "Subscription / Editing Agency"],
          rows: [
            ["Who edits your video", "The exact editor whose portfolio you reviewed", "Rotating pool of junior editors managed by an account rep"],
            ["Visual & pacing consistency", "High - learns your voice, humor, and audience", "Variable - style shifts whenever editors rotate"],
            ["Communication", "Direct Slack, WhatsApp, or Frame.io with the editor", "Ticket queue or project manager relay (telephone game)"],
            ["Custom 2D motion & niche nuance", "Tailored diagrams, accurate industry visuals", "Often relies on preset packs and generic stock footage"],
            ["Best volume fit", "1–4 long-form + 8–30 Shorts/month with high polish", "High-volume ad variations or multi-brand factory throughput"],
          ],
        },
      },
      {
        id: "unlimited-trap",
        heading: "2. The hidden catch behind 'unlimited video editing'",
        paragraphs: [
          "Almost every 'unlimited' agency operates on a single-active-request queue with 48-hour turnarounds per revision. In practice, one 15-minute YouTube video plus two rounds of notes can consume an entire week of your queue - yielding 3 to 4 videos a month, edited by whichever junior editor happened to be free that morning.",
          "For generic social ads or simple internal training videos, that trade-off can work fine. For founder-led YouTube channels, podcasts, or Bitcoin and fintech brands where credibility and audience retention drive revenue, inconsistent pacing and generic stock visuals cost far more in lost trust than the subscription saves.",
        ],
      },
      {
        id: "when-freelancer-wins",
        heading: "3. When a dedicated freelance editor is the smarter investment",
        paragraphs: [
          "Choose a dedicated freelance partner on a clear monthly retainer when:",
        ],
        bullets: [
          "Your channel or brand has a distinct editorial voice that can’t look templated.",
          "You cover technical, financial, Bitcoin, or product topics where visuals must be accurate.",
          "You want one direct point of contact who remembers last month’s feedback automatically.",
          "You want long-form YouTube edits, Shorts/Reels clips, and 2D brand motion to share one consistent look.",
        ],
      },
      {
        id: "when-agency-wins",
        heading: "4. When an agency makes more sense",
        paragraphs: [
          "To be completely transparent, an agency is usually the better fit if you need 24/7 multi-language localization, live event teams editing 40 daily clips simultaneously across five brands, or full-service studio production (scripting, filming, media buying, and thumbnails bundled together).",
          "For almost every solo creator, podcast host, startup founder, and lean marketing team, working directly with one senior freelance editor gets better videos shipped faster.",
        ],
      },
    ],
    faqs: [
      {
        question: "What happens if a freelance editor gets overloaded during a busy launch week?",
        answer:
          "On a monthly retainer, weekly editing capacity is reserved specifically for your channel in advance, and major launch timelines are scheduled ahead of time so delivery windows stay predictable.",
      },
      {
        question: "Can one freelance editor handle long-form YouTube, Shorts, and 2D brand animation?",
        answer:
          "Yes - my workflow covers long-form YouTube and podcast editing, vertical Shorts/Reels/X clipping, and custom 2D brand animations and diagrams under one consistent visual direction.",
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle {
  const found = guideArticles.find((article) => article.slug === slug);
  if (!found) throw new Error(`Unknown guide slug: ${slug}`);
  return found;
}

export function getGuidesForService(serviceSlug: string): GuideArticle[] {
  return guideArticles.filter((article) => article.relatedServiceSlugs.includes(serviceSlug));
}
