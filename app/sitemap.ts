import type { MetadataRoute } from "next";
import { guideArticles } from "./guides-data";
import { pricingPackages } from "./pricing-data";
import { serviceOfferings } from "./services-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1, changeFrequency: "weekly" as const },
    { path: "/services", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/pricing", priority: 0.95, changeFrequency: "weekly" as const },
    ...pricingPackages.map((pkg) => ({
      path: `/pricing/${pkg.slug}`,
      priority: 0.85,
      changeFrequency: "monthly" as const,
    })),
    ...serviceOfferings.map((service) => ({
      path: `/services/${service.slug}`,
      priority: 0.9,
      changeFrequency: "monthly" as const,
    })),
    { path: "/services/video-editor-india", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/guides", priority: 0.85, changeFrequency: "weekly" as const },
    ...guideArticles.map((guide) => ({
      path: `/guides/${guide.slug}`,
      priority: 0.85,
      changeFrequency: "monthly" as const,
    })),
    { path: "/work", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/work/shorts", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/work/21st-capital-introduction", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/work/xiaomi-13-pro-review", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/work/motion-brand-animation", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/work/21st-capital-interview", priority: 0.8, changeFrequency: "monthly" as const },
  ];

  const lastModified = new Date("2026-12-25T00:00:00.000Z");

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: new URL(path, "https://sarthakeai.com").href,
    lastModified,
    changeFrequency,
    priority,
  }));
}
