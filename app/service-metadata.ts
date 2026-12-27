import type { Metadata } from "next";
import type { ServiceOffering } from "./services-data";

export function serviceMetadata(service: ServiceOffering): Metadata {
  const url = `/services/${service.slug}`;
  const ogImage = `/og/${service.slug}.png`;
  return {
    title: service.seoTitle,
    description: service.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: service.seoTitle,
      description: service.seoDescription,
      siteName: "Sarthak EAI",
      url,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: service.seoTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: service.seoTitle,
      description: service.seoDescription,
      images: [ogImage],
    },
  };
}
