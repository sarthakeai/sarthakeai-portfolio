import type { PackageSlug } from "./pricing-data";
import type { SsrFaqItem } from "./SsrFaqList";

export type InlineRichBlock = {
  text: string;
};

export type PlanEditorialTable = {
  headers: readonly string[];
  rows: readonly (readonly string[])[];
  footnote?: string;
};

export type PlanEditorialSection = {
  id: string;
  heading: string;
  kicker?: string;
  paragraphs?: readonly string[];
  orderedList?: readonly string[];
  bullets?: readonly string[];
  table?: PlanEditorialTable;
  codeBlock?: {
    label: string;
    content: string;
  };
};

export type PlanEditorialContent = {
  introParagraphs: readonly string[];
  sections: readonly PlanEditorialSection[];
  faqs: readonly SsrFaqItem[];
  faqHeading: string;
  faqNote: string;
};

const planEditorialMap: Partial<Record<PackageSlug, PlanEditorialContent>> = {
  "test-edit": {
    introParagraphs: [
      "Try my editing on your own footage before committing to a monthly retainer. Portfolios only show highlight reels - a paid test edit shows you how I actually handle your raw footage, pacing, audio, and deadlines.",
      "For $50 flat, you get one vertical Short (up to 60s) or a 2-minute YouTube cut, edited personally by me in Premiere Pro and After Effects and delivered in 24 hours.",
    ],
    sections: [
      {
        id: "workflow-24h",
        kicker: "How it runs",
        heading: "How the 24-Hour Workflow Runs",
        orderedList: [
          "**Send raw footage and a brief.** Share a Drive, Dropbox, or Frame.io link plus style notes. No payment upfront; I reply within 6 hours.",
          "**Confirm scope and pay $50.** Once I verify the files and lock your 24-hour slot, you settle $50 and I edit immediately - no junior hand-offs.",
          "**Review and decide.** Get a 1080p or 4K MP4 with 1 revision round. Scale into [pricing](/pricing) or a 10%-off [monthly retainer](/pricing/retainer), or keep the finished asset with zero lock-in.",
        ],
      },
      {
        id: "deliverables",
        kicker: "Included",
        heading: "Exact Deliverables",
        table: {
          headers: ["Item", "Vertical Short (9:16)", "YouTube Sample (16:9)"],
          rows: [
            ["Runtime", "Up to 60s", "2-min opening or explainer cut"],
            ["Turnaround", "24 hours", "24 hours"],
            ["Craft", "Hook cut, safe-zone captions, B-roll, light 2D, SFX", "Hook, tight trims, B-roll, clean titles, light 2D"],
            ["AI-assisted prep", "Dialogue cleanup & visual accents included", "Dialogue cleanup & visual accents included"],
            ["Revisions / Export", "1 round (Frame.io/Drive) · 1080p & 4K MP4", "1 round (Frame.io/Drive) · 1080p & 4K MP4"],
            ["Price", "$50 flat (after scope check)", "$50 flat (after scope check)"],
          ],
        },
      },
      {
        id: "why-paid-test",
        kicker: "Why $50",
        heading: "Why a $50 Paid Test Beats Free Sample Traps",
        paragraphs: [
          "Senior editors skip free specs, leaving beginners or agencies that bait with a strong demo then assign your account to a junior. A $50 paid test buys real focus, clean sound design, and an honest deadline check so you judge production quality - not a rushed throwaway clip.",
        ],
      },
      {
        id: "brief-template",
        kicker: "Copy & send",
        heading: "Copy-Paste Test Edit Brief Template",
        paragraphs: [
          "Email [work@sarthakeai.com](mailto:work@sarthakeai.com) or paste into the booking form:",
        ],
        codeBlock: {
          label: "Test Edit Brief",
          content: [
            "1. Format: [ ] 60s Short (9:16)  OR  [ ] 2-min YouTube Cut (16:9)",
            "2. Footage link (Drive/Dropbox/Frame.io): [URL]",
            "3. Timestamp (optional; blank = I pick hook): [e.g. 12:10-16:00]",
            "4. Reference channels/clips (1-2 URLs): [URLs]",
            "5. Pacing: [ ] Punchy  [ ] Clean/measured  [ ] Documentary",
            "6. Brand kit (fonts, hex colors, logo): [Link]",
            "7. Platform & caption prefs: [YouTube / X / Reels]",
            "8. Deadline & timezone: [Date / TZ]",
          ].join("\n"),
        },
      },
      {
        id: "buyer-scorecard",
        kicker: "Scorecard",
        heading: "10-Point Buyer Scorecard",
        paragraphs: ["Grade my cut - or compare two editors - 0 or 1 per line:"],
        orderedList: [
          "Opening 3 seconds earn attention cleanly.",
          "Filler and dead air trimmed naturally.",
          "Captions accurate (jargon and tickers included).",
          "Text clears mobile UI safe zones.",
          "Every visual clarifies a spoken point.",
          "Dialogue clean, even, and noise-free.",
          "Music and SFX never fight speech.",
          "Brand fonts, colors, and tone matched.",
          "Delivered inside 24 hours.",
          "Communication direct and easy to follow.",
        ],
      },
      {
        id: "payment-methods",
        kicker: "Billing & samples",
        heading: "Payment Methods",
        paragraphs: [
          "Billed after scope confirmation via Wise, PayPal, bank transfer, Upwork, Bitcoin (BTC), or USDC.",
          "See examples first in [Swan Bitcoin & Roxom Shorts](/work/shorts) and the [21st Capital brand intro](/work/21st-capital-introduction), or check [YouTube video editing](/services/youtube-video-editing) and [short-form video editing](/services/short-form-video-editing).",
        ],
      },
    ],
    faqHeading: "Paid test edit FAQs",
    faqNote: "Quick answers before sending raw footage.",
    faqs: [
      {
        question: "Do I pay before you see the footage?",
        answer: "No. Send footage first. I reply within 6 hours to confirm scope and send the payment link (or BTC/USDC invoice) after we align.",
      },
      {
        question: "Can you pick the best clip from a full podcast?",
        answer: "Yes. Leave timestamps blank and I will mine the hook myself as part of the test.",
      },
      {
        question: "Who edits the $50 test?",
        answer: "I cut every test personally in Premiere Pro and After Effects - the same editor handling any future retainer.",
      },
      {
        question: "What comes next after the test?",
        answer: "Book single Shorts ($60), long-form edits ($300-$450), brand motion ($400/min), or a 10%-off monthly retainer.",
      },
    ],
  },
  retainer: {
    introParagraphs: [
      "Weekly channels slow down when every upload needs a fresh quote, a repeated brief, or a rotating agency editor who forgets your style. A monthly retainer locks your show into my calendar with 10% off single-project rates, a shared brand kit, and direct editor-to-founder access.",
      "I edit every episode myself in Premiere Pro and After Effects - the same setup I have used across 380+ long-form videos and 800+ shorts for Swan Bitcoin, Simply Bitcoin, 21st Capital, Roxom, and Bitcoin Treasuries. AI-assisted audio cleanup, custom 2D elements, and generated B-roll are included whenever the cut needs them.",
    ],
    sections: [
      {
        id: "retainer-plans",
        kicker: "Retainer tiers",
        heading: "Monthly Retainer Plans (10% Off)",
        table: {
          headers: ["Plan", "Monthly Deliverables", "One-Off", "Retainer", "Savings"],
          rows: [
            ["Standard 4-Video", "4 YouTube (8-20m) or podcast (<=45m) edits + reusable brand kit", "$1,200", "$1,080/mo ($270/video)", "$120/mo"],
            ["Complex 4-Video", "4 heavy-motion edits: custom 2D diagrams, dense cutaways & SFX", "$1,800", "$1,620/mo ($405/video)", "$180/mo"],
            ["Custom Hybrid", "Mix long-form + Shorts + 2D (base: 2 Standard + 8 Shorts)", "From $1,080", "From $972/mo ($270-$405/ep, $54/Short, $360/min)", "From $108/mo"],
          ],
          footnote: "Shorts-only option: 12-Short Pack at $648/mo ($54/clip, saves $72/mo). Add-ons: Custom YouTube Thumbnails (+$20/ep vs. +$25) and 3 Shorts cutdowns/ep (+$125/video).",
        },
      },
      {
        id: "weekly-sla",
        kicker: "Reserved capacity",
        heading: "Reserved Weekly Slot SLA",
        paragraphs: ["I cap active retainers so you never sit inside an \"unlimited\" ticket queue:"],
        bullets: [
          "**Fixed drop day:** Pick your recurring weekly footage hand-off day (for example, Mondays or Thursdays).",
          "**Predictable turnaround:** 2 days Standard, 2-3 days Complex, 1 day Shorts.",
          "**2 revision rounds** per deliverable in 4K MP4 with priority ahead of one-off bookings.",
          "**Week-one onboarding:** Before episode one ships, I lock your typography, lower-third templates, caption safe zones, audio loudness target, and color look into a reusable Premiere Pro and After Effects kit.",
        ],
      },
      {
        id: "review-workflow",
        kicker: "Collaboration",
        heading: "Frame.io, Google Drive & Slack Workflow",
        paragraphs: [
          "Zero account-manager relay. Drop raw files in Google Drive, Dropbox, or Frame.io on your slot day. Review cuts arrive as time-coded Frame.io or Drive links; both revision rounds run directly in Slack, WhatsApp, or email with clear status updates. Because your fonts, lower thirds, color grading, and caption rules stay locked inside one kit, episode ten carries the exact same polish as episode one.",
        ],
      },
      {
        id: "overnight-ist",
        kicker: "Time zone edge",
        heading: "Overnight IST Turnaround for US & UK Teams",
        paragraphs: [
          "Editing from New Delhi (IST) gives Western teams a free extra production day. Upload raw footage at your end of day in New York, Austin, or London; I edit overnight and your cut waits in your inbox next morning.",
        ],
      },
      {
        id: "pause-terms",
        kicker: "Flexibility",
        heading: "Pause, Rollover & No-Lock-In Terms",
        paragraphs: [
          "No annual contracts. Scale up, adjust tiers, or pause anytime with 14 days' notice. If a shoot slips, flag me ahead of your slot week and we shift that edit within the billing cycle rather than losing it. Billing is 50% upfront / 50% on monthly completion via Wise, PayPal, bank transfer, Upwork, Bitcoin (BTC), or USDC.",
        ],
      },
      {
        id: "proof-and-services",
        kicker: "Next steps",
        heading: "Proof & Related Services",
        paragraphs: [
          "Compare single rates on [pricing](/pricing), model your monthly budget in the [free Editing Cost Calculator](/tools/editing-cost-calculator), watch [21st Capital interview](/work/21st-capital-interview) and [Xiaomi 13 Pro review](/work/xiaomi-13-pro-review), or read [pricing & retainers](/guides/video-editing-pricing-and-retainers) and [freelance editor vs agency](/guides/freelance-video-editor-vs-agency). Related services: [YouTube editing](/services/youtube-video-editing), [podcast editing](/services/podcast-video-editing), [short-form editing](/services/short-form-video-editing), and [Bitcoin & fintech editing](/services/bitcoin-crypto-video-editing).",
        ],
      },
    ],
    faqHeading: "Monthly retainer FAQs",
    faqNote: "Billing, capacity, volume changes, and crypto invoices.",
    faqs: [
      {
        question: "Can we test one edit before a retainer?",
        answer: "Yes. Start with a $50 Paid Test Edit or one full video, then lock a monthly slot once fit is proven.",
      },
      {
        question: "What if launch week needs extra volume?",
        answer: "Tell me 1-2 weeks ahead and we add extra episodes, Shorts, or 2D motion at your 10% retainer rate.",
      },
      {
        question: "Do 60+ minute podcasts fit Standard ($1,080/mo)?",
        answer: "Standard and Complex cover 8-20 min YouTube or up to 45 min interviews; 60+ min multi-cam episodes are scoped fairly on brief.",
      },
      {
        question: "Do you accept Bitcoin or USDC?",
        answer: "Yes. Invoices are USD-denominated and payable via Wise, PayPal, bank transfer, Upwork, BTC, or USDC.",
      },
    ],
  },
};

export function getPlanEditorial(slug: PackageSlug): PlanEditorialContent | undefined {
  return planEditorialMap[slug];
}
