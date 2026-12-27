import type { Metadata } from "next";
import type { CaseStudy } from "./case-study-data";
import { getCaseStudyEditorial } from "./case-study-editorial";

export function caseStudyMetadata(study: CaseStudy): Metadata {
  const editorial = getCaseStudyEditorial(study.slug);
  const url = `/work/${study.slug}`;
  const image = study.media[0];
  const images = image ? [{ url: image.poster, width: image.width, height: image.height, alt: study.title }] : [];
  return {
    title: editorial.seoTitle,
    description: editorial.seoDescription,
    alternates: { canonical: url },
    openGraph: { title: editorial.seoTitle, description: editorial.seoDescription, siteName: "Sarthak EAI", url, type: "website", images },
    twitter: { card: "summary_large_image", title: editorial.seoTitle, description: editorial.seoDescription, images: images.map((item) => item.url) },
  };
}
