export type CaseStudyEditorial = {
  seoTitle: string;
  seoDescription: string;
  publishedDate: string;
  supportingCopy: string;
  editorialBreakdown: string;
  craftHighlights: string[];
  specRows: readonly (readonly [string, string])[];
  challengeText: string;
  craftPoints: readonly string[];
  aiAssisted: string;
  stayedHuman: string;
  closingHeading: string;
  closingText: string;
};

export type VideoMeta = {
  description: string;
  duration: string;
  uploadDate: string;
};

export const videoMetaById: Record<string, VideoMeta> = {
  "swan-01": {
    description: "Vertical 9:16 macro commentary clip edited for Swan Bitcoin ('China Is Laughing at America') with hook-first pacing, safe-zone captions, cutaways, and clean sound design.",
    duration: "PT59S",
    uploadDate: "2026-06-15T00:00:00Z",
  },
  "swan-02": {
    description: "Swan Bitcoin vertical Short ('How Bitcoin Changed Property Forever') featuring tight interview trims, readable mobile typography, contextual B-roll, and subtle audio cues.",
    duration: "PT55S",
    uploadDate: "2026-06-14T00:00:00Z",
  },
  "swan-03": {
    description: "Short-form X and Shorts edit for Swan Bitcoin ('Is Bitcoin Playing the Long Game?') built around clean thesis pacing, proofread finance captions, and restrained SFX.",
    duration: "PT51S",
    uploadDate: "2026-06-12T00:00:00Z",
  },
  "swan-04": {
    description: "High-retention vertical clip for Swan Bitcoin ('Bitcoin Is Economic Armor') combining custom 2D motion accents, mobile-safe captions, and balanced dialogue cleanup.",
    duration: "PT41S",
    uploadDate: "2026-06-11T00:00:00Z",
  },
  "swan-05": {
    description: "91-second Swan Bitcoin vertical explainer ('The Only Money They Cannot Take') restructured from a long-form interview with chapter pacing, visuals, and vocal leveling.",
    duration: "PT1M31S",
    uploadDate: "2026-06-10T00:00:00Z",
  },
  "swan-06": {
    description: "Vertical Bitcoin story edit for Swan Bitcoin ('The Bitcoin Journey') featuring rapid opening hook construction, narrative cutaways, and clean music ducking.",
    duration: "PT40S",
    uploadDate: "2026-06-09T00:00:00Z",
  },
  "swan-07": {
    description: "Swan Bitcoin vertical purchasing-power clip ('The $999 iPhone vs. $2,250 Bitcoin') pairing side-by-side 2D comparison graphics with crisp mobile-safe captions.",
    duration: "PT42S",
    uploadDate: "2026-06-08T00:00:00Z",
  },
  "swan-08": {
    description: "Market-cycle short-form clip for Swan Bitcoin ('The Pattern Behind Bitcoin Growth') integrating animated 2D data visuals, tight trims, and finance-grade typography.",
    duration: "PT57S",
    uploadDate: "2026-06-07T00:00:00Z",
  },
  "swan-09": {
    description: "67-second vertical commentary edit for Swan Bitcoin ('When Bitcoin Moves') pacing guest emphasis with clean lower-third context, B-roll, and subtle transition hits.",
    duration: "PT1M7S",
    uploadDate: "2026-06-06T00:00:00Z",
  },
  "swan-10": {
    description: "Conviction clip edited for Swan Bitcoin ('Why I Am Still Buying Bitcoin') using natural speech cadence, dead-air cuts, and crisp sound-off social captioning.",
    duration: "PT42S",
    uploadDate: "2026-06-05T00:00:00Z",
  },
  "swan-11": {
    description: "66-second vertical institutional finance cut for Swan Bitcoin ('JP Morgan of Digital Assets') with clean speaker framing, accurate tickers, and balanced audio.",
    duration: "PT1M6S",
    uploadDate: "2026-06-04T00:00:00Z",
  },
  "swan-12": {
    description: "Michael Saylor vertical keynote clip edited for Swan Bitcoin ('450 Trillion Will Flow Into Bitcoin') featuring bold 2D figure callouts, captions, and pacing polish.",
    duration: "PT1M9S",
    uploadDate: "2026-06-03T00:00:00Z",
  },
  "roxom-01": {
    description: "26-second vertical interview clip for Roxom ('Can Bitcoin Monetize Peace?') built around an immediate contrarian hook, sharp framing, and mobile-safe subtitles.",
    duration: "PT26S",
    uploadDate: "2026-06-13T00:00:00Z",
  },
  "roxom-02": {
    description: "Roxom vertical short-form edit ('Bitcoin Will Only Get Rarer') combining scarcity-themed Bitcoin visuals, custom 2D motion accents, and crisp audio polish.",
    duration: "PT49S",
    uploadDate: "2026-06-02T00:00:00Z",
  },
  "roxom-03": {
    description: "58-second vertical clip edited for Roxom ('Bitcoin Is Perfect Money') structured with branded visual layouts, tight conversational cuts, and restrained SFX.",
    duration: "PT58S",
    uploadDate: "2026-06-01T00:00:00Z",
  },
  "roxom-04": {
    description: "44-second data-focused vertical edit for Roxom ('Tether Data Unveiled') turning stablecoin metrics into clean on-screen callouts with verified spelling and pacing.",
    duration: "PT44S",
    uploadDate: "2026-05-30T00:00:00Z",
  },
  "21st-capital-01": {
    description: "One-minute presenter-led company introduction for 21st Capital ('Unlock Bitcoin's Potential') with custom 2D financial diagrams, layout design, and sound design.",
    duration: "PT1M1S",
    uploadDate: "2026-05-10T00:00:00Z",
  },
  "youtube-xiaomi-13-pro": {
    description: "12-minute 39-second hands-on Xiaomi 13 Pro tech review created, filmed, and edited by Sarthak Sharma (Sarthak EAI) with chapter pacing, B-roll, and 2D spec callouts.",
    duration: "PT12M39S",
    uploadDate: "2023-06-04T04:30:02Z",
  },
  "motion-bitcoin-treasuries": {
    description: "6-second custom 2D logo reveal and intro animation created for Bitcoin Treasuries with geometric masking, smooth easing curves, and institutional sound design.",
    duration: "PT6S",
    uploadDate: "2026-06-01T00:00:00Z",
  },
  "motion-hashrateup-swan": {
    description: "8-second co-branded 2D motion animation balancing HashrateUp and Swan Bitcoin identities inside one cohesive transition rig and layered sound cue.",
    duration: "PT8S",
    uploadDate: "2026-05-25T00:00:00Z",
  },
  "motion-swan-logo": {
    description: "10-second standalone 2D logo motion signature created for Swan Bitcoin, built from scratch in After Effects for repeatable weekly shows and Shorts.",
    duration: "PT10S",
    uploadDate: "2026-05-20T00:00:00Z",
  },
  "podcast-21st-capital": {
    description: "32-minute 58-second Bitcoin podcast and interview edit for 21st Capital ('Panic is Coming') featuring conversational trims, multi-speaker layouts, captions, and audio leveling.",
    duration: "PT32M58S",
    uploadDate: "2026-04-20T00:00:00Z",
  },
};

const caseStudyEditorialBySlug: Record<string, CaseStudyEditorial> = {
  "short-form-video": {
    seoTitle: "Swan Bitcoin & Roxom Shorts Portfolio | Sarthak EAI",
    seoDescription: "16 vertical Shorts & X clips edited for Swan Bitcoin and Roxom. Retention hooks, finance-grade captions, custom 2D motion, cutaways & clean SFX.",
    publishedDate: "2026-06-15T00:00:00Z",
    supportingCopy: "This collection brings together 16 vertical 9:16 edits cut from interviews, panels, and macro discussions - 12 for Swan Bitcoin and 4 for Roxom. Pieces like China Is Laughing at America, Bitcoin Is Economic Armor, The $999 iPhone vs. $2,250 Bitcoin, Michael Saylor: 450 Trillion Will Flow Into Bitcoin, and Roxom's Tether Data Unveiled show the exact editing system built across 2+ years of delivering roughly 30 Shorts per month for Bitcoin media teams.",
    editorialBreakdown: "Across Bitcoin and macro interviews, viewers on X, YouTube Shorts, and Instagram Reels decide in the first two seconds whether to keep watching. Each clip is restructured around a single sharp thesis, pairing crisp AI-assisted dialogue cleanup with editorial typography, contextual B-roll, and subtle sound cues that reinforce key arguments without visual clutter.",
    craftHighlights: [
      "Re-cut long-form interviews and talks into standalone 30-60 second vertical narratives",
      "Designed readable, safe-zone-aware caption styles built for sound-off mobile feeds",
      "Integrated charts, headlines, and Bitcoin/macro visual cutaways to clarify complex ideas",
      "Mixed voice clarity, subtle SFX transitions, and music pacing for high completion rates",
    ],
    specRows: [
      ["Client / Niche", "Swan Bitcoin & Roxom (Bitcoin, macro finance & digital asset media)"],
      ["Format", "16 vertical 9:16 clips (X, YouTube Shorts, Instagram Reels), 30-60s range"],
      ["Role", "Clip selection, narrative editing, captions, 2D motion, B-roll & sound design"],
      ["Tools", "Premiere Pro, After Effects, AI dialogue cleanup & visual prep"],
      ["Turnaround", "1 day per Short (priority cadence on monthly retainers)"],
      ["Equivalent Pricing Tier", "$60/Short one-off ($54/clip at 5+ bulk or $648/mo 12-Short pack)"],
    ],
    challengeText: "Long-form Bitcoin and macro conversations rarely drop a ready-made vertical hook at a neat timestamp. Guests build context slowly, reference charts off screen, or mention tickers and policy shifts that confuse casual scrollers. On X, YouTube Shorts, and Reels, viewers scroll muted inside the first two seconds. Auto-clippers cut mid-thought, misspell domain terms, and dump loud neon subtitles right underneath platform UI buttons. The job was to make complex monetary ideas readable in silence, credible to institutional listeners, and tight enough to finish without cheap gimmicks.",
    craftPoints: [
      "**Opening hook reconstruction:** Each clip opens on the sharpest claim or contrast line (for example, the iPhone-versus-Bitcoin purchasing-power framing or Can Bitcoin Monetize Peace?), trimming throat-clearing intros and slow setup sentences so the premise lands immediately.",
      "**Pacing and dead-air control:** Filler words, hesitations, and off-topic tangents are tightened down to conversational rhythm - brisk enough for mobile feeds without chopping natural vocal cadence.",
      "**Safe-zone caption architecture:** Typography is styled to match each brand's tone, kept cleanly above bottom descriptions and clear of right-side engagement buttons. Financial terms, figures, and proper nouns are proofread manually instead of trusted to raw auto-captions.",
      "**2D motion and contextual cutaways:** When a speaker mentions historical price patterns (The Pattern Behind Bitcoin Growth), supply scarcity (Bitcoin Will Only Get Rarer), or stablecoin figures (Tether Data Unveiled), custom 2D motion callouts, headlines, and macro B-roll clarify the argument on beat.",
      "**Audio cleanup and SFX restraint:** Dialogue is leveled and cleaned for phone speakers first, paired with subtle transition hits and low-level music beds that mark topic shifts without fighting the voice.",
      "**Platform-aware export delivery:** X feeds autoplay muted alongside dense text posts, while YouTube Shorts and Instagram Reels overlay right-side engagement buttons and bottom titles. Framing speaker eyes, charts, and captions inside shared safe zones keeps one 9:16 master crisp across all three networks without messy re-crops or obscured labels.",
    ],
    aiAssisted: "Initial transcript indexing for mining candidate clips, dialogue noise cleanup and vocal de-reverb, and occasional generated B-roll or custom visual accents where archival stock looked generic.",
    stayedHuman: "Picking which thesis holds up standalone, rewriting opening clip structure, proofreading every Bitcoin term and number, hand-keyframing 2D motion graphics, safe-zone layout, SFX timing, and final pacing review in Premiere Pro and After Effects.",
    closingHeading: "Ready to Run Clips Like These?",
    closingText: "Explore the full [short-form video editing](/services/short-form-video-editing) service and [Bitcoin & fintech video editing](/services/bitcoin-crypto-video-editing) page, read my playbook on [turning a 60-minute Bitcoin podcast into 15 Shorts](/guides/repurpose-bitcoin-podcast-into-shorts), compare [Opus Clip vs human editing](/guides/opus-clip-vs-human-editor), or test one raw clip of yours via the [$50 Paid Test Edit](/pricing/test-edit) (delivered in 24 hours). For ongoing weekly volume, check [monthly retainers](/pricing/retainer).",
  },
  "21st-capital-introduction": {
    seoTitle: "21st Capital Brand Intro Case Study | Sarthak EAI",
    seoDescription: "How a 1-minute presenter-led company intro for 21st Capital combined custom financial diagrams, 2D motion graphics & sound design to explain Bitcoin.",
    publishedDate: "2026-05-10T00:00:00Z",
    supportingCopy: "Unlock Bitcoin's Potential is a one-minute, presenter-led company introduction built for 21st Capital. Rather than hiding a financial brand behind a generic SaaS slideshow or over-crowded kinetic text, this edit anchors trust on the human presenter and layers custom 2D diagrams only when a visual makes the underlying Bitcoin concept faster to grasp.",
    editorialBreakdown: "Company introduction videos have to build trust fast. Rather than crowding the frame with stock templates, the pacing stays anchored to the presenter while custom vector diagrams and clean motion graphics enter only at the exact beat a concept needs visual clarity - ideal for fintech, Bitcoin, and B2B founders introducing their product.",
    craftHighlights: [
      "Structured a tight 60-second narrative tailored for homepage and social brand introductions",
      "Built custom 2D explainer diagrams and clean layouts matched to brand typography",
      "Balanced presenter dialogue with clean sound design accents on every visual transition",
      "Delivered crisp web-ready masters designed to convert first-time visitors quickly",
    ],
    specRows: [
      ["Client / Niche", "21st Capital (Bitcoin & financial services)"],
      ["Format", "1-minute (60s) presenter-led brand introduction & explainer (16:9)"],
      ["Role", "Editing, 2D motion graphics, custom diagrams, layout design & sound design"],
      ["Tools", "Premiere Pro, After Effects, custom vector diagram design & AI visual prep"],
      ["Turnaround", "2-4 days typical for 1-minute brand motion tier"],
      ["Equivalent Pricing Tier", "$400/finished minute ($360/min inside a monthly retainer)"],
    ],
    challengeText: "Homepage and investor-deck intro videos have a narrow window to answer two questions: what does this company actually do, and should I trust them with serious money or attention? Many fintech teams default to stock templates full of glowing grids and floating coins, which instantly makes a brand look interchangeable. On the other hand, a static talking head explaining financial mechanics for 60 seconds asks too much cognitive effort from a first-time visitor. The editorial challenge was balancing human authority with crisp visual explanation - all inside one focused minute.",
    craftPoints: [
      "**Opening credibility beat:** The cut establishes the presenter and core thesis immediately with restrained typography and clean framing, letting the brand voice feel composed rather than frantic.",
      "**Visual hierarchy and layout design:** Instead of slapping icons across the speaker's chest, scenes shift intentionally between full-frame presenter shots and structured split-screen or diagram canvases aligned to 21st Capital's visual identity.",
      "**Purpose-built 2D diagrams:** Every financial concept gets a custom vector diagram animated with smooth easing and clear focal order so the viewer's eye follows one idea at a time - never competing text walls.",
      "**Presenter-synced pacing:** Cuts land on spoken phrase boundaries and breath cues, giving complex statements a beat to settle before the next visual state enters.",
      "**Sound design for physical weight:** Subtle risers, soft UI clicks, and balanced background scoring give motion elements tactile polish while keeping voiceover clarity front and center for desktop speakers and mobile headphones alike.",
      "**Web-ready export standards:** Clean color consistency and sharp 4K/1080p masters ensure crisp typography when embedded on a homepage hero, pitch deck, or LinkedIn launch post.",
      "**Reusable campaign utility:** Clean modular compositions make it simple to pull silent loop cuts, cropped social teasers, or updated product callouts later without rebuilding the entire animation from scratch. Every scene ships aligned to strict typographic margins so headlines stay readable on laptops and phones alike.",
    ],
    aiAssisted: "Dialogue cleanup, room-tone smoothing, and generating optional original texture/visual elements where standard stock footage failed to match the brand palette.",
    stayedHuman: "Story pacing inside the 60-second constraint, custom vector layout grids, After Effects keyframe curves, brand typography consistency, sound design cue placement, and final visual polish across every transition.",
    closingHeading: "Need a Brand Intro Without Agency Bloat?",
    closingText: "Western motion agencies regularly charge $1,000-$5,000+ per finished minute for presenter-led explainers. Compare that directly with my $400/min [custom 2D motion graphics](/services/motion-brand-animation) tier and [Bitcoin & fintech video editing](/services/bitcoin-crypto-video-editing) service. Read my breakdown on [freelance video editor vs agency](/guides/freelance-video-editor-vs-agency), view more identity motion in [selected brand animations](/work/motion-brand-animation), or test my pacing first with a [$50 Paid Test Edit](/pricing/test-edit).",
  },
  "xiaomi-13-pro-review": {
    seoTitle: "Xiaomi 13 Pro YouTube Review Edit | Sarthak EAI",
    seoDescription: "Hands-on Xiaomi 13 Pro long-form YouTube tech review created & edited by Sarthak Sharma. Narrative pacing, B-roll rhythm, 2D graphics & audio polish.",
    publishedDate: "2023-06-04T04:30:02Z",
    supportingCopy: "Xiaomi 13 Pro Review: Just Wow! (Hindi) was scripted, filmed, hosted, and edited for my own tech YouTube channel (@sarthakeai, running since 2016). Putting this piece next to client work matters for one simple reason: editors who only cut other people's timelines rarely feel the sting of a viewer clicking away in the first 30 seconds. Running my own channel forces every cut, B-roll shot, and graphic callout to earn the viewer's next minute.",
    editorialBreakdown: "Editing for my own YouTube channel shapes how I edit for client channels: every section has to earn the viewer's next minute. In this Xiaomi 13 Pro review, product B-roll, camera sample comparisons, on-screen specs, and music shifts work together so technical details feel engaging and effortless to follow from the opening hook to the final verdict.",
    craftHighlights: [
      "Paced A-roll commentary and macro product B-roll around natural story chapters",
      "Designed clean on-screen callouts and comparison layouts for quick visual scanning",
      "Layered subtle whooshes, room tone, and music transitions to maintain momentum",
      "Built with real YouTube creator instincts for opening hooks and audience retention",
    ],
    specRows: [
      ["Client / Niche", "Sarthak EAI / @sarthakeai (Consumer tech & smartphone reviews)"],
      ["Format", "Long-form YouTube hardware review (16:9, Hindi)"],
      ["Role", "Creator, story structure, A-roll/B-roll edit, 2D spec callouts & sound design"],
      ["Tools", "Premiere Pro, After Effects, audio cleanup & color matching"],
      ["Direct Watch Link", "https://www.youtube.com/watch?v=5MWtToYnA00"],
      ["Equivalent Pricing Tier", "$300 Standard to $450 Complex YouTube edit ($270-$405 on monthly retainer)"],
    ],
    challengeText: "Flagship smartphone reviews face brutal viewer fatigue on YouTube. Viewers already know the spec sheet from leak articles and can bounce to twenty competing channels in one click. Listing RAM, screen brightness, and battery numbers over shaky desk B-roll kills watch time fast. The challenge was pacing a detailed hands-on review so technical tradeoffs felt tangible, camera sample comparisons stayed easy to judge visually, and the video moved smoothly from opening hook through the final buying verdict.",
    craftPoints: [
      "**Opening hook and expectation setting:** The opening frames pair strong product visuals and a direct point of view instead of a slow branded intro, immediately answering why should you care about this phone?",
      "**Chapter rhythm between A-roll and macro B-roll:** Rather than dumping all spoken commentary up front, tight A-roll segments trade off with intentional macro hardware shots, usage footage, and side-by-side camera comparisons matched to each spoken claim.",
      "**Visual reset and spec callout cards:** Dense technical figures become clean on-screen callouts and comparison layouts designed for quick scanning, breaking up visual monotony so viewers stay oriented without rewinding.",
      "**Audio, room tone, and music transitions:** Music cues shift softly between product chapters (design, display, camera, battery, verdict), using subtle whooshes and cleaned vocal levels so chapter resets feel smooth rather than jarring.",
      "**Creator-side judgment:** Because I publish both in English for international brands and in Hindi for @sarthakeai, I know firsthand how packaging, title promises, and timeline pacing have to agree with each other from frame one.",
      "**Lighting and color continuity:** Shooting a real product review across desk A-roll, handheld macro clips, and outdoor camera samples introduces shifting white balance and exposure. Subtle color matching ties those sources into one cohesive visual look so footage cuts feel intentional rather than stitched together from separate shoots.",
      "**Honest verdict structure:** Rather than burying tradeoffs at the end behind filler recaps, strengths and limitations land clearly right before the closing summary so buyers leave with an actionable decision.",
    ],
    aiAssisted: "Transcript review for trimming repetitive phrasing, dialogue cleanup to tame room reflections, and subtle asset cleanup where needed.",
    stayedHuman: "Story arc, hook choice, camera-sample comparison timing, hand-built spec cards and 2D motion callouts, music track selection, chapter energy shifts, and color consistency across desk and outdoor shots.",
    closingHeading: "Want Creator-Minded Editing on Your Channel?",
    closingText: "See what is included inside my [YouTube retention video editing](/services/youtube-video-editing) and [tech & B2B SaaS YouTube editor](/services/tech-saas-youtube-editor) services, check my checklist on [how to hire a YouTube video editor](/guides/how-to-hire-a-youtube-video-editor), or compare remote workflow details for [hiring a video editor from India](/services/video-editor-india). Ready to test pacing on one of your own recordings? Start with a [$50 Paid Test Edit](/pricing/test-edit) delivered in 24 hours.",
  },
  "motion-brand-animation": {
    seoTitle: "Bitcoin Treasuries & Swan 2D Motion Work | Sarthak EAI",
    seoDescription: "Custom 2D logo & brand motion animations for Bitcoin Treasuries, HashrateUp x Swan & Swan Bitcoin. Clean identity motion built without stock templates.",
    publishedDate: "2026-06-01T00:00:00Z",
    supportingCopy: "This showcase brings together three custom 2D identity and motion pieces built for distinct Bitcoin brands: the Bitcoin Treasuries intro, the HashrateUp x Swan animation, and the Swan logo animation. Each project had to turn static brand marks into reusable intro and transition assets that hold up across YouTube episodes, podcast shows, and social clips - without looking like a recycled marketplace template.",
    editorialBreakdown: "Strong brand motion turns a static logo into a memorable signature across YouTube intros, podcasts, and social videos. Each animation in this set - for Bitcoin Treasuries, HashrateUp x Swan, and Swan - was designed around each brand's shapes, pacing, and sound so it feels custom-built rather than pulled from a generic preset pack.",
    craftHighlights: [
      "Custom 2D logo animation and reveal timing tailored to three distinct brand identities",
      "Clean geometric curves, smooth easing, and sharp typographic rhythm",
      "Layered custom sound design hits and textures to give each animation physical weight",
      "Delivered reusable broadcast and YouTube intro/outro masters with clean alpha options",
    ],
    specRows: [
      ["Client / Niche", "Bitcoin Treasuries, HashrateUp x Swan & Swan Bitcoin (Bitcoin media & data)"],
      ["Format", "3 custom 2D logo reveals & brand motion identity assets (16:9 + alpha masters)"],
      ["Role", "2D animation, motion graphics, geometric rigging, timing & sound design"],
      ["Tools", "After Effects, Premiere Pro & custom sound design layers"],
      ["Turnaround", "2-4 days typical depending on length and complexity"],
      ["Equivalent Pricing Tier", "$400/finished minute ($360/min on monthly retainers; short logo stingers scoped on brief)"],
    ],
    challengeText: "Most crypto and finance channels download the same ten $15 intro templates: glowing neon dust, aggressive glitch zooms, and generic orchestral hits. Viewers immediately tune out during those intros - or assume the research behind the brand is equally cookie-cutter. Bitcoin Treasuries needed institutional clarity; HashrateUp x Swan needed two recognizable brand identities sharing one cohesive frame without clashing; and Swan needed clean, decisive logo motion worthy of repeated play across weekly shows and vertical clips.",
    craftPoints: [
      "**Identity-first motion physics:** Every animation starts from the geometry of the actual logo mark. Rather than slapping generic spin or bounce presets onto a PNG, strokes, masks, and shapes move in directions and speeds matched to each brand's visual character.",
      "**Smooth easing and typographic discipline:** Custom graph-editor curves control acceleration and settle time so reveals feel crisp and deliberate instead of linear or twitchy. Typography enters with restrained spacing and high contrast so wordmarks stay legible even on smaller mobile screens.",
      "**Co-brand balance (HashrateUp x Swan):** When pairing two distinct brands, motion timing gives equal visual weight to each identity before locking them together cleanly, avoiding cluttered overlap.",
      "**Layered sound design:** Subtle mechanical clicks, tonal swells, and restrained bass hits anchor every visual settle so the animation feels physically grounded without blowing out headphones before the host speaks.",
      "**Reusable delivery package:** Masters export as clean 4K MP4 files plus alpha/transparent-channel options where needed, ready to drop straight over long-form podcasts, X videos, and event reels.",
      "**Three distinct brand goals, zero recycled rigs:** The Bitcoin Treasuries intro prioritizes institutional clarity and crisp data-brand authority so corporate viewers immediately recognize the source. The HashrateUp x Swan animation balances two equal identities inside a single shared timing beat so collaborative shows feel unified. The Swan logo animation distills into a compact, punchy signature built to stay legible over repeating weekly episodes, conference cuts, and fast-scroll social feeds.",
    ],
    aiAssisted: "Optional cleanups, texture experiments, and supporting visual assets where appropriate during early look-development.",
    stayedHuman: "Every vector path, mask reveal, After Effects easing curve, co-brand layout timing, color calibration, sound-effect layering, and alpha-channel export verification. Zero preset intro packs.",
    closingHeading: "Pair Your Motion Identity With Ongoing Content",
    closingText: "See how brand motion integrates with long-form explainers inside [custom 2D motion graphics](/services/motion-brand-animation) and [Bitcoin & fintech video editing](/services/bitcoin-crypto-video-editing). Compare it in action on the [21st Capital brand intro](/work/21st-capital-introduction) and [Swan Bitcoin & Roxom Shorts](/work/shorts), check full rates on [pricing](/pricing), or start with a [$50 Paid Test Edit](/pricing/test-edit) to judge pacing and motion taste on your footage.",
  },
  "21st-capital-interview": {
    seoTitle: "21st Capital Podcast Interview Edit | Sarthak EAI",
    seoDescription: "Long-form Bitcoin podcast & interview edit for 21st Capital featuring clean conversational pacing, multi-speaker layouts, captions & selective motion.",
    publishedDate: "2026-04-20T00:00:00Z",
    supportingCopy: "21st Capital Panic is Coming is a long-form Bitcoin podcast and interview edit built for depth without bloat. On serious macro and financial shows, viewers tune in for sharp conversation - not loud zooms every three seconds. My goal was keeping the discussion direct, legible, and easy to stay inside from start to finish, while structuring visual frames so standout moments double cleanly as vertical Shorts and X clips.",
    editorialBreakdown: "Long-form interviews lose viewers when the video feels static or cluttered. Here, clean multi-speaker framing, tight trims around filler pauses, readable captions, and clear on-screen visuals keep viewers focused on the ideas - while creating natural highlight moments ready to clip into vertical Shorts.",
    craftHighlights: [
      "Tightened conversational flow while preserving authentic tone and speaker energy",
      "Structured multi-speaker layout framing and clean lower thirds",
      "Added clean captions and supporting visuals only where they made a point clearer",
      "Built to watch cleanly on YouTube and clip easily into vertical Shorts and X posts",
    ],
    specRows: [
      ["Client / Niche", "21st Capital (Bitcoin, macro & financial advisory media)"],
      ["Format", "Long-form YouTube podcast & interview edit (16:9)"],
      ["Role", "Editorial pacing, multi-speaker layout design, captions, motion graphics & audio polish"],
      ["Tools", "Premiere Pro, After Effects, AI dialogue cleanup & transcript indexing"],
      ["Direct Watch Link", "https://www.youtube.com/watch?v=X5Z5VLdJxC4"],
      ["Equivalent Pricing Tier", "$300 Standard (up to 45 min) to $450 Complex ($270-$405 on monthly retainer; 60+ min scoped on brief)"],
    ],
    challengeText: "Remote financial interviews routinely break down in two opposite ways. Either an editor leaves the raw Zoom recording completely untouched - awkward pauses, unbalanced microphones, and flat static frames that lose viewers fast - or an over-caffeinated editor floods a serious macro conversation with memes and distracting sound effects that erode institutional trust. This edit needed clean, editorial restraint: sharp audio, thoughtful speaker layouts, and motion graphics strictly when they clarified an argument.",
    craftPoints: [
      "**Conversational pacing without artificial speed:** Dead air, cross-talk stumbles, and long setup pauses are trimmed cleanly while preserving authentic speaker cadence, reactions, and emphasis so the interview still feels human.",
      "**Multi-speaker layout discipline:** Instead of staring at an unbalanced side-by-side grid for the whole runtime, framing rotates smoothly between solo speaker close-ups and structured branded dual-speaker layouts matched to who drives the point.",
      "**Selective captions and visual support:** Lower thirds, speaker names, subtle key-point callouts, and light motion graphics appear only when an idea earns visual anchoring - giving viewers breathing room during high-signal passages.",
      "**Cross-speaker audio leveling:** Remote guests rarely record on matching mics. Dialogue cleanup, EQ balance, and noise reduction bring both sides to consistent loudness so listeners never reach for the volume slider.",
      "**Clip-ready structure for downstream Shorts:** Clean framing margins, consistent visual identity, and transcript markers make pulling 8-15 standalone vertical segments for X, Shorts, and Reels fast right after publishing the full YouTube episode.",
      "**Consistent guest-intro and chapter cues:** First-time viewers joining mid-episode or scrubbing the progress bar immediately know who is speaking and what topic is live thanks to tidy lower thirds and restrained visual anchors - keeping watch sessions comfortable for both podcast regulars and new subscribers arriving from search.",
      "**Cross-platform audio specs:** Final exports balance vocal warmth and steady loudness across headphones, laptop speakers, and car playback so audio-first listeners get the same clarity as YouTube viewers.",
    ],
    aiAssisted: "Transcript generation for rapid review and candidate clip tagging, plus dialogue noise reduction and acoustic cleanup across mismatched remote microphone recordings.",
    stayedHuman: "Cutting decisions that preserve tone and nuance, speaker-switch timing, branded layout design, accurate finance captions and lower thirds, selective 2D callouts, and final full-length quality checks.",
    closingHeading: "Turn One Interview Into a Week of Content",
    closingText: "Explore my [podcast & interview editing](/services/podcast-video-editing) and [Bitcoin & fintech video editing](/services/bitcoin-crypto-video-editing) pages, see how long-form episodes feed vertical clips in [my guide to turning a 60-minute Bitcoin podcast into 15 Shorts](/guides/repurpose-bitcoin-podcast-into-shorts), and view companion short-form work in [Swan Bitcoin & Roxom Shorts](/work/shorts). To test one episode segment before committing, start with a [$50 Paid Test Edit](/pricing/test-edit) or explore [monthly retainers](/pricing/retainer).",
  },
};

export function getCaseStudyEditorial(slug: string): CaseStudyEditorial {
  return caseStudyEditorialBySlug[slug] ?? caseStudyEditorialBySlug["short-form-video"];
}
