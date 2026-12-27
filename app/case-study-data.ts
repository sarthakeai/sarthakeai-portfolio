import { projects, selectedShortFormMedia, shortFormProjectCopy, type Project } from "./portfolio-data";

export type CaseStudy = {
  slug: string;
  title: string;
  eyebrow: string;
  client: string;
  category: string;
  platforms?: string[];
  description: string;
  roles: string[];
  ratio: Project["ratio"];
  media: NonNullable<Project["media"]>;
  externalUrl?: string;
};

function caseStudyFor(id: string, details: Omit<CaseStudy, "title" | "description" | "roles" | "ratio" | "media" | "externalUrl">): CaseStudy[] {
  const project = projects.find((item) => item.id === id);
  // A removed project takes only its case study out of the catalogue.
  if (!project) return [];
  return [{
    ...details,
    title: project.title,
    description: project.description,
    roles: project.roles,
    ratio: project.ratio,
    media: project.media ?? [],
    externalUrl: project.externalUrl,
  }];
}

const shortFormStudies: CaseStudy[] = selectedShortFormMedia.length ? [{
  slug: "short-form-video",
  title: shortFormProjectCopy.title,
  eyebrow: "Swan Bitcoin + Roxom · Short-form social video",
  client: "Swan Bitcoin / Roxom",
  category: "Short-form social editing",
  platforms: ["X", "YouTube Shorts", "Instagram"],
  description: shortFormProjectCopy.description,
  roles: ["Editing", "Captions", "Motion Graphics", "Sound Design"],
  ratio: "portrait",
  media: selectedShortFormMedia,
}] : [];

export const caseStudies: CaseStudy[] = [
  ...shortFormStudies,
  ...caseStudyFor("21st-capital-introduction", {
    slug: "21st-capital-introduction",
    eyebrow: "21st Capital · Company introduction",
    client: "21st Capital",
    category: "Brand introduction",
  }),
  ...caseStudyFor("youtube-long-form", {
    slug: "xiaomi-13-pro-review",
    eyebrow: "Sarthak EAI · Long-form review",
    client: "Sarthak EAI",
    category: "YouTube long-form",
  }),
  ...caseStudyFor("motion-brand-animation", {
    slug: "motion-brand-animation",
    eyebrow: "Motion & brand animation",
    client: "Bitcoin Treasuries / HashrateUp × Swan / Swan",
    category: "Motion & brand animation",
  }),
  ...caseStudyFor("podcast-interview", {
    slug: "21st-capital-interview",
    eyebrow: "21st Capital · Interview episode",
    client: "21st Capital",
    category: "Podcast & interview",
  }),
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((study) => study.slug === slug);
}

export function getNextCaseStudy(slug: string) {
  const index = caseStudies.findIndex((study) => study.slug === slug);
  return caseStudies.length > 1 && index >= 0 ? caseStudies[(index + 1) % caseStudies.length] : undefined;
}

export function getCaseStudyPath(slug: string) {
  return `/work/${slug === "short-form-video" ? "shorts" : slug}`;
}
