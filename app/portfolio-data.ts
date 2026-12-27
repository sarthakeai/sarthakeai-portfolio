type ProjectBase = {
  id: string;
  title: string;
  client?: string;
  category: string;
  contentType: string;
  description: string;
  roles: string[];
  result?: { value: string; label: string };
  artLabel: string;
  tone: string;
  ratio: "portrait" | "wide" | "square";
  featured?: boolean;
  layout?: "large" | "small" | "centered";
  media?: ProjectMedia[];
  externalUrl?: string;
  caseStudySlug?: string;
};

export type ProjectMedia = {
  id: string;
  title: string;
  videoUrl?: string;
  externalUrl?: string;
  poster: string;
  posterFallbacks?: string[];
  width: number;
  height: number;
  featured?: boolean;
};

export type Project = ProjectBase;

// Real portfolio projects. Optimized website copies live under public/work;
// original masters remain outside the site project.
export const projects: Project[] = [
  {
    id: "swan-bitcoin",
    title: "Vertical edits for Swan & Roxom",
    client: "Swan Bitcoin",
    category: "Short-form video",
    contentType: "Short-form social edits",
    description: "Short-form edits from interviews and talks, with captions, cutaways, motion graphics and sound design to keep things moving.",
    roles: ["Editing", "Captions", "Motion Graphics", "Sound Design"],
    artLabel: "Swan Bitcoin",
    tone: "ink",
    ratio: "portrait",
    layout: "large",
    media: [
      { id: "swan-01", title: "China Is Laughing at America", videoUrl: "/work/swan/swan-short-01-preview.mp4", poster: "/work/swan/swan-short-01-poster.webp", width: 540, height: 960 },
      { id: "swan-02", title: "How Bitcoin Changed Property Forever", videoUrl: "/work/swan/swan-short-02-preview.mp4", poster: "/work/swan/swan-short-02-poster.webp", width: 540, height: 960 },
      { id: "swan-03", title: "Is Bitcoin Playing the Long Game?", videoUrl: "/work/swan/swan-short-03-preview.mp4", poster: "/work/swan/swan-short-03-poster.webp", width: 540, height: 960 },
      { id: "swan-04", title: "Bitcoin Is Economic Armor", videoUrl: "/work/swan/swan-short-04-preview.mp4", poster: "/work/swan/swan-short-04-economic-armor.webp", width: 941, height: 1672, featured: true },
      { id: "swan-05", title: "The Only Money They Cannot Take", videoUrl: "/work/swan/swan-short-05-preview.mp4", poster: "/work/swan/swan-short-05-poster.webp", width: 540, height: 960 },
      { id: "swan-06", title: "The Bitcoin Journey", videoUrl: "/work/swan/swan-short-06-preview.mp4", poster: "/work/swan/swan-short-06-poster.webp", width: 540, height: 960 },
      { id: "swan-07", title: "The $999 iPhone vs. $2,250 Bitcoin", videoUrl: "/work/swan/swan-short-07-preview.mp4", poster: "/work/swan/swan-short-07-poster.webp", width: 540, height: 960, featured: true },
      { id: "swan-08", title: "The Pattern Behind Bitcoin Growth", videoUrl: "/work/swan/swan-short-08-preview.mp4", poster: "/work/swan/swan-short-08-poster.webp", width: 540, height: 960, featured: true },
      { id: "swan-09", title: "When Bitcoin Moves", videoUrl: "/work/swan/swan-short-09-preview.mp4", poster: "/work/swan/swan-short-09-poster.webp", width: 540, height: 960 },
      { id: "swan-10", title: "Why I Am Still Buying Bitcoin", videoUrl: "/work/swan/swan-short-10-preview.mp4", poster: "/work/swan/swan-short-10-poster.webp", width: 540, height: 960 },
      { id: "swan-11", title: "JP Morgan of Digital Assets", videoUrl: "/work/swan/swan-short-11-preview.mp4", poster: "/work/swan/swan-short-11-poster.webp", width: 540, height: 960 },
      { id: "swan-12", title: "Michael Saylor 450 Trillion Will Flow Into Bitcoin", videoUrl: "/work/swan/michael-saylor-450-trillion-preview.mp4", poster: "/work/swan/michael-saylor-450-trillion-assets-poster.webp", width: 540, height: 960 },
    ],
  },
  {
    id: "roxom",
    title: "Roxom social edits",
    client: "Roxom",
    category: "Short-form video",
    contentType: "Short-form social edits",
    description: "Vertical clips built from interviews and event footage, using captions, structured layouts and Bitcoin imagery.",
    roles: ["Editing", "Captions", "Motion Graphics", "Sound Design"],
    artLabel: "Roxom",
    tone: "cobalt",
    ratio: "portrait",
    layout: "small",
    media: [
      { id: "roxom-01", title: "Can Bitcoin Monetize Peace?", videoUrl: "/work/roxom/roxom-short-01-preview.mp4", poster: "/work/roxom/roxom-short-01-poster.webp", width: 540, height: 960, featured: true },
      { id: "roxom-02", title: "Bitcoin Will Only Get Rarer", videoUrl: "/work/roxom/roxom-short-02-preview.mp4", poster: "/work/roxom/roxom-short-02-poster.webp", width: 540, height: 960 },
      { id: "roxom-03", title: "Bitcoin Is Perfect Money", videoUrl: "/work/roxom/roxom-short-03-preview.mp4", poster: "/work/roxom/roxom-short-03-poster.webp", width: 540, height: 960, featured: true },
      { id: "roxom-04", title: "Tether Data Unveiled", videoUrl: "/work/roxom/roxom-short-04-preview.mp4", poster: "/work/roxom/roxom-short-04-poster.webp", width: 540, height: 960, featured: true },
    ],
  },
  {
    id: "youtube-long-form",
    title: "Xiaomi 13 Pro review",
    client: "Sarthak EAI",
    category: "YouTube long-form",
    contentType: "Long-form review",
    description: "A hands-on review from my own tech channel, edited around the product, the pacing and the way I wanted the story to flow.",
    roles: ["Editing", "Story Structure", "Motion Graphics", "Sound Design"],
    artLabel: "Xiaomi 13 Pro",
    tone: "clay",
    ratio: "wide",
    layout: "small",
    caseStudySlug: "xiaomi-13-pro-review",
    externalUrl: "https://youtu.be/5MWtToYnA00?si=C8LS743wbJXIkAWy",
    media: [
      {
        id: "youtube-xiaomi-13-pro",
        title: "Xiaomi 13 Pro Review: Just Wow! (Hindi)",
        externalUrl: "https://youtu.be/5MWtToYnA00?si=C8LS743wbJXIkAWy",
        poster: "/work/youtube/xiaomi-13-pro-poster.webp",
        posterFallbacks: [
          "https://i.ytimg.com/vi/5MWtToYnA00/sddefault.jpg",
          "https://i.ytimg.com/vi/5MWtToYnA00/hqdefault.jpg",
        ],
        width: 1755,
        height: 877,
        featured: true,
      },
    ],
  },
  {
    id: "21st-capital-introduction",
    title: "21st Capital introduction",
    client: "21st Capital",
    category: "Brand introductions",
    contentType: "Company introduction",
    description: "A one-minute company intro built around the presenter, with diagrams and motion used to make the ideas easier to follow.",
    roles: ["Editing", "Motion Graphics", "Layout Design", "Sound Design"],
    artLabel: "21st Capital",
    tone: "acid",
    ratio: "wide",
    layout: "large",
    caseStudySlug: "21st-capital-introduction",
    media: [
      { id: "21st-capital-01", title: "Unlock Bitcoin's Potential", videoUrl: "/work/21st-capital/21st-capital-intro-preview.mp4", poster: "/work/21st-capital/21st-capital-intro-poster.webp", width: 1280, height: 720, featured: true },
    ],
  },
  {
    id: "motion-brand-animation",
    title: "Selected brand animations",
    category: "Motion & brand animation",
    contentType: "Brand animation",
    description: "A mix of logo and brand animations I created for Bitcoin Treasuries, HashrateUp × Swan and Swan.",
    roles: ["Motion Graphics", "2D Animation", "Logo Animation", "Editing", "Sound Design"],
    artLabel: "Motion & Brand Animation",
    tone: "sand",
    ratio: "wide",
    layout: "large",
    caseStudySlug: "motion-brand-animation",
    media: [
      {
        id: "motion-bitcoin-treasuries",
        title: "Bitcoin Treasuries intro",
        videoUrl: "/work/motion/motion-bitcoin-treasuries-preview.mp4",
        poster: "/work/motion/motion-bitcoin-treasuries-poster.webp",
        width: 1280,
        height: 720,
        featured: true,
      },
      {
        id: "motion-hashrateup-swan",
        title: "HashrateUp × Swan animation",
        videoUrl: "/work/motion/motion-hashrateup-swan-preview.mp4",
        poster: "/work/motion/motion-hashrateup-swan-poster.webp",
        width: 1280,
        height: 720,
      },
      {
        id: "motion-swan-logo",
        title: "Swan logo animation",
        videoUrl: "/work/motion/motion-swan-logo-preview.mp4",
        poster: "/work/motion/motion-swan-logo-poster.webp",
        width: 1280,
        height: 720,
      },
    ],
  },
  {
    id: "podcast-interview",
    title: "21st Capital interview",
    client: "21st Capital",
    category: "Podcasts & interviews",
    contentType: "Interview episode",
    description: "A conversation-led edit where I focused on keeping the pacing clean and using visuals only where they actually helped the discussion.",
    roles: ["Editing", "Motion Graphics", "Layout Design", "Captions"],
    artLabel: "21st Capital interview",
    tone: "ink",
    ratio: "wide",
    layout: "small",
    caseStudySlug: "21st-capital-interview",
    externalUrl: "https://youtu.be/X5Z5VLdJxC4?si=xjztMcaGd1S-CfQH",
    media: [
      {
        id: "podcast-21st-capital",
        title: "21st Capital Panic is Coming",
        externalUrl: "https://youtu.be/X5Z5VLdJxC4?si=xjztMcaGd1S-CfQH",
        poster: "/work/youtube/21st-capital-interview-poster.webp",
        posterFallbacks: [
          "https://i.ytimg.com/vi/X5Z5VLdJxC4/sddefault.jpg",
          "https://i.ytimg.com/vi/X5Z5VLdJxC4/hqdefault.jpg",
        ],
        width: 1280,
        height: 720,
        featured: true,
      },
    ],
  },
];

// Shared display copy for the combined short-form Work card and its modal.
const leadShortFormProject = projects.find((project) => project.category === "Short-form video");
export const shortFormProjectCopy = {
  title: leadShortFormProject?.title ?? "Short-form video editing",
  description: leadShortFormProject?.description ?? "",
} as const;

const selectedShortFormOrder = [
  "swan-01",
  "swan-02",
  "swan-04",
  "roxom-04",
  "swan-03",
  "swan-05",
  "roxom-01",
  "swan-06",
  "swan-07",
  "roxom-02",
  "swan-08",
  "swan-09",
  "roxom-03",
  "swan-10",
  "swan-12",
  "swan-11",
] as const;

const shortFormMediaById = new Map(
  projects
    .filter((project) => project.category === "Short-form video")
    .flatMap((project) => project.media ?? [])
    .map((media) => [media.id, media] as const),
);

export const selectedShortFormMedia: ProjectMedia[] = selectedShortFormOrder.map((id) => shortFormMediaById.get(id))
  .filter((media): media is ProjectMedia => Boolean(media));

export const categories = [
  "All",
  "Short-form video",
  "YouTube long-form",
  "Brand introductions",
  "Motion & brand animation",
  "Podcasts & interviews",
];

export const stats = [
  { value: "5", label: "years of experience" },
  { value: "380+", label: "long-form videos" },
  { value: "800+", label: "short-form videos" },
];

export type Client = {
  name: string;
  logo: string;
  darkLogo?: string;
  width: number;
  height: number;
  url?: string;
  type?: "brand" | "creator";
  size?: "standard" | "wide" | "tall" | "padded";
  presence?: "balanced" | "strong";
};

// Add, remove or reorder collaborators here. Links remain optional.
export const clients: Client[] = [
  { name: "Bitcoin Treasuries", logo: "/collaborators/bitcoin-treasuries.svg", darkLogo: "/collaborators/bitcoin-treasuries-dark.svg", width: 509, height: 53, type: "brand", size: "wide", presence: "strong" },
  { name: "Swan Bitcoin", logo: "/collaborators/swan-bitcoin.svg", darkLogo: "/collaborators/swan-bitcoin-dark.svg", width: 719, height: 204, type: "brand", presence: "strong" },
  { name: "Simply Bitcoin", logo: "/collaborators/simply-bitcoin.svg", width: 785, height: 504, type: "creator", size: "tall", presence: "strong" },
  { name: "Roxom", logo: "/collaborators/roxom-tv.png", width: 757, height: 177, type: "brand" },
  { name: "21st Capital", logo: "/collaborators/21st-capital.svg", darkLogo: "/collaborators/21st-capital-dark.svg", width: 80, height: 30, type: "brand", presence: "strong" },
  { name: "Zimo Media", logo: "/collaborators/zimo-media.svg", darkLogo: "/collaborators/zimo-media-dark.svg", width: 382, height: 105, type: "brand" },
  { name: "BTC Sessions", logo: "/collaborators/btc-sessions.webp", width: 1200, height: 800, type: "creator", size: "padded", presence: "strong" },
];

export const socials = [
  { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/sarthak.eai" },
  { platform: "x", label: "X / Twitter", href: "https://x.com/sarthakeai" },
  { platform: "youtube", label: "YouTube", href: "https://www.youtube.com/@sarthakeai" },
];

export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  image?: string;
  logo?: string;
};
export const testimonials: Testimonial[] = [];
