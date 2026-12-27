export type PricingMode = "single" | "monthly";
export type ComplexityTierSlug = "standard" | "complex";
export type PackageSlug =
  | "test-edit"
  | "shorts"
  | "long-form"
  | "brand-motion"
  | "shorts-pack"
  | "retainer"
  | "hybrid";

/* Real-world USD rates - edit here to update cards, odometers & checkout. */
export const RATES = {
  testEdit: 50,
  shortSingle: 60,
  shortMonthly: 54,
  longStandard: 300,
  longComplex: 450,
  retainerStandard: 270,
  retainerComplex: 405,
  brandMotionPerMin: 400,
  hybridMotionPerMin: 360,
  thumbSingle: 25,
  thumbMonthly: 20,
  rushShort: 25,
  rushLong: 90,
  dualShortSingle: 15,
  dualShortMonthly: 12,
  dualBrand: 85,
  cutdownsSingle: 140,
  cutdownsMonthly: 125,
} as const;

export const HYBRID_DEFAULTS = { longForm: 2, shorts: 8, motionMins: 0 } as const;

export type ComplexityTier = {
  checkoutName: string;
  unitUsd: number;
  baseUsd: number;
  items: readonly string[];
};

export type QuantityConfig = {
  label: string;
  unitSingular: string;
  unitPlural: string;
  min: number;
  max: number;
  defaultQty: number;
  unitUsd?: number;
  bulkThreshold?: number;
  bulkDiscountPct?: number;
};

export type PricingPackage = {
  slug: PackageSlug;
  mode: PricingMode;
  eyebrow: string;
  name: string;
  checkoutName: string;
  role: string;
  fromLabel: string;
  baseUsd: number | null;
  suffix: string;
  cta: string;
  msgCta: string;
  inherit?: string;
  spotlight?: boolean;
  popular?: boolean;
  perMinute?: boolean;
  hasComplexity?: boolean;
  isHybrid?: boolean;
  quantityConfig?: QuantityConfig;
  tiers?: Record<ComplexityTierSlug, ComplexityTier>;
  items?: readonly string[];
  foot: string;
  rushUsd?: number | "brief";
  rushLabel?: string;
  extraLabel?: string;
  extraUnitUsd?: number | "brief";
  extraPerUnit?: boolean;
  thumbUnitUsd?: number;
  fullPayment?: boolean;
  counterpartSlug?: PackageSlug;
};

export const MODE_OPTIONS = [
  { value: "single" as const, label: "One-Off" },
  { value: "monthly" as const, label: "Monthly", badge: "-10%" },
] as const;

export const COMPLEXITY_OPTIONS = [
  { value: "standard" as const, label: "Standard" },
  { value: "complex" as const, label: "Complex" },
] as const;

export const pricingPackages: readonly PricingPackage[] = [
  {
    slug: "test-edit",
    mode: "single",
    eyebrow: "Paid Sample",
    name: "Test Edit",
    checkoutName: "Paid Test Edit",
    role: "Verify pacing, captions & sound before committing",
    fromLabel: "1 Short or 2-min YouTube sample",
    baseUsd: RATES.testEdit,
    suffix: "/ sample",
    cta: `Book $${RATES.testEdit} sample`,
    msgCta: `Book $${RATES.testEdit} sample`,
    items: [
      "1 vertical Short (60s) or 2-min YouTube cut",
      "1-day delivery",
      "1 revision round included",
      "1080p / 4K MP4 export",
    ],
    foot: "One-time paid sample · Zero lock-in",
    fullPayment: true,
  },
  {
    slug: "shorts",
    mode: "single",
    eyebrow: "Short-Form",
    name: "Shorts & Reels",
    checkoutName: "Vertical Short-Form Edit",
    role: "Vertical 9:16 cuts built for YouTube, Instagram & X",
    fromLabel: "10% off automatically at 5+ clips",
    baseUsd: RATES.shortSingle,
    suffix: "/ short",
    cta: "Book Shorts",
    msgCta: "Send Short brief",
    quantityConfig: {
      label: "Number of Shorts",
      unitSingular: "Short",
      unitPlural: "Shorts",
      min: 1,
      max: 20,
      defaultQty: 1,
      bulkThreshold: 5,
      bulkDiscountPct: 10,
    },
    items: [
      "Up to 60–90s vertical edit (9:16)",
      "Hook pacing, custom captions & SFX",
      "Custom B-roll, AI visual accents & 2D motion",
      "1-day delivery · 2 revisions",
      "1080p & 4K MP4 export",
    ],
    foot: `Or $${RATES.shortMonthly}/clip monthly · Same-day rush available`,
    rushUsd: RATES.rushShort,
    rushLabel: "Same-Day Express Rush",
    extraLabel: "Dual 9:16 + 16:9 / 1:1",
    extraUnitUsd: RATES.dualShortSingle,
    extraPerUnit: true,
    fullPayment: true,
    counterpartSlug: "shorts-pack",
  },
  {
    slug: "long-form",
    mode: "single",
    eyebrow: "Long-Form",
    name: "YouTube & Podcast",
    checkoutName: "Standard YouTube / Podcast Edit",
    role: "Story-driven long-form editing for channels & interviews",
    fromLabel: "Standard vs Complex",
    spotlight: true,
    popular: true,
    hasComplexity: true,
    baseUsd: RATES.longStandard,
    suffix: "/ video",
    cta: "Book Long-Form",
    msgCta: "Send video brief",
    quantityConfig: {
      label: "Number of videos",
      unitSingular: "video",
      unitPlural: "videos",
      min: 1,
      max: 12,
      defaultQty: 1,
      bulkThreshold: 3,
      bulkDiscountPct: 10,
    },
    tiers: {
      standard: {
        checkoutName: "Standard YouTube / Podcast Edit",
        unitUsd: RATES.longStandard,
        baseUsd: RATES.longStandard,
        items: [
          "8–20 min YouTube or up to 45m interview",
          "Tight pacing, multi-cam & clean titles",
          "AI dialogue cleanup & balanced sound mix",
          "2-day delivery · 2 revisions",
          "4K MP4 export",
        ],
      },
      complex: {
        checkoutName: "Complex Motion-Heavy YouTube Edit",
        unitUsd: RATES.longComplex,
        baseUsd: RATES.longComplex,
        items: [
          "10–20 min retention-heavy breakdown",
          "Custom 2D motion graphics & data callouts",
          "Custom AI video B-roll & full sound design",
          "2–3 day delivery · 2 revisions",
          "4K MP4 export",
        ],
      },
    },
    foot: "10% off at 3+ videos · 50% upfront after scope",
    rushUsd: RATES.rushLong,
    rushLabel: "1-Day Express Rush",
    extraLabel: "3 Vertical Shorts Cutdowns",
    extraUnitUsd: RATES.cutdownsSingle,
    extraPerUnit: true,
    thumbUnitUsd: RATES.thumbSingle,
    counterpartSlug: "retainer",
  },
  {
    slug: "brand-motion",
    mode: "single",
    eyebrow: "Brand & Motion",
    name: "Brand Intro & 2D",
    checkoutName: "Brand Intro & 2D Motion Video",
    role: "Company intros, product launches & explainer animations",
    fromLabel: "Per finished minute",
    baseUsd: RATES.brandMotionPerMin,
    perMinute: true,
    suffix: "/ min",
    cta: "Quote Brand Intro",
    msgCta: "Send brand brief",
    items: [
      "Custom 2D motion, AI visuals & generated video",
      "Presenter-led pacing & logo animation",
      "Layered brand sound design",
      "2–4 day delivery · 2 revisions",
      "4K MP4 + clean motion renders",
    ],
    foot: "Same quality as 21st Capital & Bitcoin Treasuries",
    rushUsd: "brief",
    rushLabel: "Priority Rush",
    extraLabel: "Dual 16:9 + 9:16 Cut",
    extraUnitUsd: RATES.dualBrand,
  },
  {
    slug: "shorts-pack",
    mode: "monthly",
    eyebrow: "Monthly Shorts",
    name: "12 Shorts Pack",
    checkoutName: "12-Short Monthly Pack",
    role: "Weekly vertical batches ready for YouTube, IG & X",
    fromLabel: `$${RATES.shortMonthly} per Short · Save $${(RATES.shortSingle - RATES.shortMonthly) * 12}/mo`,
    baseUsd: RATES.shortMonthly * 12,
    suffix: "/ month",
    cta: "Start Shorts Pack",
    msgCta: "Request monthly Shorts pack",
    quantityConfig: {
      label: "Shorts per month",
      unitSingular: "Short",
      unitPlural: "Shorts",
      min: 8,
      max: 30,
      defaultQty: 12,
      unitUsd: RATES.shortMonthly,
    },
    items: [
      "12 vertical 60–90s edits / month",
      "Unified caption, 2D motion & AI visual kit",
      "Priority 1-day clip turnaround",
      "2 revision rounds per Short",
      "1080p & 4K MP4 export",
    ],
    foot: "Flexible volume (8–30/mo) · Pause anytime",
    extraLabel: "Dual 9:16 + 16:9 / 1:1",
    extraUnitUsd: RATES.dualShortMonthly,
    extraPerUnit: true,
    counterpartSlug: "shorts",
  },
  {
    slug: "retainer",
    mode: "monthly",
    eyebrow: "Channel Partner",
    name: "4-Video Retainer",
    checkoutName: "4-Video Monthly Retainer",
    role: "Dedicated weekly editing for active channels & shows",
    fromLabel: "Standard vs Complex · Save 10%",
    spotlight: true,
    popular: true,
    hasComplexity: true,
    baseUsd: RATES.retainerStandard * 4,
    suffix: "/ month",
    cta: "Reserve Monthly Slot",
    msgCta: "Inquire for monthly slot",
    quantityConfig: {
      label: "Videos per month",
      unitSingular: "video",
      unitPlural: "videos",
      min: 2,
      max: 12,
      defaultQty: 4,
    },
    tiers: {
      standard: {
        checkoutName: "Standard Monthly Retainer",
        unitUsd: RATES.retainerStandard,
        baseUsd: RATES.retainerStandard * 4,
        items: [
          "4 full YouTube or podcast episodes / mo",
          "2-day turnaround · reserved weekly slot",
          "Reusable channel title & lower-third kit",
          "Direct Frame.io / Slack review loop",
          "2 revisions per episode · 4K MP4",
        ],
      },
      complex: {
        checkoutName: "Complex Motion Monthly Retainer",
        unitUsd: RATES.retainerComplex,
        baseUsd: RATES.retainerComplex * 4,
        items: [
          "4 motion-heavy YouTube breakdowns / mo",
          "Custom 2D graphics, AI visuals & SFX",
          "2-day turnaround · reserved weekly slot",
          "Direct Frame.io / Slack review loop",
          "2 revisions per episode · 4K MP4",
        ],
      },
    },
    inherit: "Everything in YouTube & Podcast, plus:",
    foot: "Flexible volume (2–12/mo) · 14-day pause notice",
    extraLabel: "3 Shorts Cutdowns / Episode",
    extraUnitUsd: RATES.cutdownsMonthly,
    extraPerUnit: true,
    thumbUnitUsd: RATES.thumbMonthly,
    counterpartSlug: "long-form",
  },
  {
    slug: "hybrid",
    mode: "monthly",
    eyebrow: "Full Channel",
    name: "Channel Hybrid",
    checkoutName: "Custom Channel Hybrid Plan",
    role: "Long-form episodes, vertical clips & 2D motion in one slot",
    fromLabel: "Custom monthly mix · 10% off",
    baseUsd: RATES.retainerStandard * HYBRID_DEFAULTS.longForm + RATES.shortMonthly * HYBRID_DEFAULTS.shorts,
    suffix: "/ month",
    cta: "Build Hybrid Plan",
    msgCta: "Send hybrid mix brief",
    isHybrid: true,
    items: [
      "Pick exact monthly counts for every format",
      "Human + AI hook mining from raw episodes",
      "Shared brand motion & caption identity",
      "Priority delivery queue & direct comms",
      "Flexible month-to-month capacity",
    ],
    foot: "Built for Bitcoin media, founders & active brands",
    rushUsd: "brief",
    rushLabel: "Priority Next-Day Queue",
    extraLabel: "Dual 16:9 + 9:16 Exports",
    extraUnitUsd: "brief",
    thumbUnitUsd: RATES.thumbMonthly,
  },
] as const;

export const singlePackages = pricingPackages.filter((p) => p.mode === "single" && p.slug !== "test-edit");
export const monthlyPackages = pricingPackages.filter((p) => p.mode === "monthly");

export const findPricingPackage = (slug: string) => pricingPackages.find((p) => p.slug === slug);
export const getPackageItems = (pkg: PricingPackage, tier: ComplexityTierSlug) =>
  (pkg.hasComplexity && pkg.tiers ? pkg.tiers[tier].items : pkg.items) ?? [];
export const formatUsd = (amount: number) => `$${Math.round(amount).toLocaleString("en-US")}`;

export type QuoteInput = {
  slug: PackageSlug;
  complexity: ComplexityTierSlug;
  quantity: number;
  minutes: number;
  hybridLongForm: number;
  hybridShorts: number;
  hybridMotionMins: number;
  rush: boolean;
  extra: boolean;
  thumb?: boolean;
};

export function computePackageQuote(input: QuoteInput) {
  const pkg = findPricingPackage(input.slug) ?? pricingPackages[0];
  const tier = pkg.hasComplexity && pkg.tiers ? pkg.tiers[input.complexity] : null;
  const items = getPackageItems(pkg, input.complexity);
  let checkoutName = tier ? tier.checkoutName : pkg.checkoutName;
  let suffix = pkg.suffix;
  let displayPrice = pkg.baseUsd !== null ? formatUsd(pkg.baseUsd) : "Custom";
  let displayPriceMax: string | null = null;
  let discountBadge: string | null = null;
  let estTag: string | null = null;
  let scopeSummary: string | null = null;
  let savingsUsd = 0;
  let quantity: number | null = null;
  const addons: string[] = [];

  const rushMode = pkg.rushUsd === undefined
    ? null
    : typeof pkg.rushUsd === "number" && (pkg.quantityConfig ? input.quantity <= 1 : true)
      ? "fixed"
      : "brief";
  const rushActive = rushMode !== null && input.rush;
  const rushFeeUsd = rushActive && rushMode === "fixed" && typeof pkg.rushUsd === "number" ? pkg.rushUsd : 0;
  if (rushActive) {
    addons.push(rushMode === "fixed" ? `${pkg.rushLabel} (+$${rushFeeUsd})` : `${pkg.rushLabel} (quoted)`);
  }

  const extraActive = pkg.extraLabel !== undefined && input.extra;
  const thumbActive = pkg.thumbUnitUsd !== undefined && Boolean(input.thumb);
  let extraUsd = 0;
  let extraChipMeta = "Quoted on brief";
  let thumbUsd = 0;
  let thumbChipMeta = pkg.thumbUnitUsd ? `+$${pkg.thumbUnitUsd}/video` : "";

  if (pkg.isHybrid) {
    const lf = Math.max(0, Math.min(10, input.hybridLongForm));
    const sh = Math.max(0, Math.min(30, input.hybridShorts));
    const mm = Math.max(0, Math.min(10, input.hybridMotionMins));
    const parts = [
      lf > 0 ? `${lf} Long-Form` : "",
      sh > 0 ? `${sh} Short${sh === 1 ? "" : "s"}` : "",
      mm > 0 ? `${mm} min Motion` : "",
    ].filter(Boolean);
    scopeSummary = parts.length ? `${parts.join(" + ")} / mo` : "Custom monthly mix";
    if (pkg.thumbUnitUsd && lf > 0) {
      const totalThumb = pkg.thumbUnitUsd * lf;
      thumbChipMeta = lf > 1 ? `+$${pkg.thumbUnitUsd}/ep (+$${totalThumb})` : `+$${totalThumb}`;
      if (thumbActive) {
        thumbUsd = totalThumb;
        addons.push(`Custom YouTube Thumbnails (+$${totalThumb})`);
      }
    } else if (thumbActive) {
      addons.push(`Custom YouTube Thumbnails ($${pkg.thumbUnitUsd ?? RATES.thumbMonthly}/ep)`);
    }
    const low = lf * RATES.retainerStandard + sh * RATES.shortMonthly + mm * RATES.hybridMotionPerMin + thumbUsd;
    const high = lf * RATES.retainerComplex + sh * RATES.shortMonthly + mm * RATES.hybridMotionPerMin + thumbUsd;
    if (low === 0) {
      displayPrice = "Custom";
      suffix = "";
    } else {
      displayPrice = formatUsd(low);
      suffix = "/ mo";
      discountBadge = "10% bundle rate";
      if (high > low) {
        displayPriceMax = formatUsd(high);
        estTag = "Standard–Complex";
      }
    }
    if (extraActive) addons.push(`${pkg.extraLabel} (quoted)`);
  } else if (pkg.perMinute) {
    const mins = Math.max(1, Math.min(10, input.minutes));
    scopeSummary = `${mins} finished min${mins === 1 ? "" : "s"}`;
    if (typeof pkg.extraUnitUsd === "number") {
      extraChipMeta = `+$${pkg.extraUnitUsd}`;
      if (extraActive) {
        extraUsd = pkg.extraUnitUsd;
        addons.push(`${pkg.extraLabel} (+$${extraUsd})`);
      }
    }
    displayPrice = formatUsd(mins * (pkg.baseUsd ?? RATES.brandMotionPerMin) + rushFeeUsd + extraUsd);
    suffix = mins === 1 ? "/ 1 min" : `/ ${mins} mins`;
    if (rushActive && rushMode === "brief") estTag = "+ rush quoted";
  } else if (pkg.quantityConfig) {
    const qc = pkg.quantityConfig;
    quantity = Math.max(qc.min, Math.min(qc.max, input.quantity));
    const unitUsd = tier ? tier.unitUsd : (qc.unitUsd ?? pkg.baseUsd ?? 0);
    const gross = unitUsd * quantity;
    let net = gross;

    if (qc.bulkThreshold && qc.bulkDiscountPct && quantity >= qc.bulkThreshold) {
      net = Math.round(gross * (1 - qc.bulkDiscountPct / 100));
      savingsUsd = gross - net;
      discountBadge = `${qc.bulkDiscountPct}% bulk off · Save $${savingsUsd}`;
    } else if (pkg.mode === "monthly") {
      const singleEquiv = pkg.slug === "shorts-pack"
        ? RATES.shortSingle * quantity
        : (input.complexity === "complex" ? RATES.longComplex : RATES.longStandard) * quantity;
      savingsUsd = Math.max(0, singleEquiv - net);
      if (savingsUsd > 0) discountBadge = `Save $${savingsUsd}/mo`;
    }

    if (typeof pkg.extraUnitUsd === "number") {
      const totalExtra = pkg.extraPerUnit ? pkg.extraUnitUsd * quantity : pkg.extraUnitUsd;
      extraChipMeta = pkg.extraPerUnit && quantity > 1
        ? `+$${pkg.extraUnitUsd}/${qc.unitSingular} (+$${totalExtra})`
        : `+$${totalExtra}`;
      if (extraActive) {
        extraUsd = totalExtra;
        addons.push(`${pkg.extraLabel} (+$${totalExtra})`);
      }
    }

    if (pkg.thumbUnitUsd !== undefined) {
      const totalThumb = pkg.thumbUnitUsd * quantity;
      thumbChipMeta = quantity > 1
        ? `+$${pkg.thumbUnitUsd}/${qc.unitSingular} (+$${totalThumb})`
        : `+$${totalThumb}`;
      if (thumbActive) {
        thumbUsd = totalThumb;
        addons.push(`Custom YouTube Thumbnail${quantity > 1 ? "s" : ""} (+$${totalThumb})`);
      }
    }

    displayPrice = formatUsd(net + rushFeeUsd + extraUsd + thumbUsd);
    const unitWord = quantity === 1 ? qc.unitSingular : qc.unitPlural;
    if (pkg.mode === "monthly") {
      suffix = "/ mo";
      scopeSummary = `${quantity} ${unitWord} / month`;
      if (pkg.slug === "shorts-pack") checkoutName = `${quantity}-Short Monthly Pack`;
      if (pkg.slug === "retainer") {
        checkoutName = `${quantity}-Video ${input.complexity === "complex" ? "Complex " : ""}Retainer`;
      }
    } else {
      suffix = quantity === 1 ? pkg.suffix : `for ${quantity} ${unitWord}`;
      if (quantity > 1) scopeSummary = `${quantity} ${unitWord}`;
    }
    if (rushActive && rushMode === "brief") estTag = "+ rush quoted";
  } else {
    displayPrice = formatUsd((pkg.baseUsd ?? 0) + rushFeeUsd);
  }

  const priceRange = displayPriceMax ? `${displayPrice}–${displayPriceMax}` : displayPrice;
  const priceFull = suffix ? `${priceRange} ${suffix}` : priceRange;
  const calendlyPlanLine = [
    `${checkoutName} (${priceFull})`,
    scopeSummary && !checkoutName.toLowerCase().includes(scopeSummary.toLowerCase()) ? scopeSummary : null,
    addons.length ? `Add-ons: ${addons.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    checkoutName,
    displayPrice,
    displayPriceMax,
    priceFull,
    suffix,
    discountBadge,
    estTag,
    scopeSummary,
    quantity,
    rushActive,
    rushMode,
    extraActive,
    extraChipMeta,
    thumbActive,
    thumbChipMeta,
    savingsUsd,
    addons,
    items,
    calendlyPlanLine,
  };
}

export type FinderFormat = "shorts" | "long-form" | "brand" | "both";
export type FinderTuple = readonly [
  id: string,
  label: string,
  hint: string,
  slug: PackageSlug,
  mode: PricingMode,
  complexity: ComplexityTierSlug | null,
  reason: string,
];
