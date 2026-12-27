import type { Metadata } from "next";
import type { GuideArticle } from "./guides-data";

export function guideMetadata(guide: GuideArticle): Metadata {
  const url = `/guides/${guide.slug}`;
  const ogImage = `/og/${guide.slug}.png`;
  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      siteName: "Sarthak EAI",
      url,
      type: "article",
      publishedTime: `${guide.publishedDate}T00:00:00.000Z`,
      authors: ["Sarthak Sharma"],
      images: [{ url: ogImage, width: 1200, height: 630, alt: guide.seoTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.seoTitle,
      description: guide.seoDescription,
      images: [ogImage],
    },
  };
}
