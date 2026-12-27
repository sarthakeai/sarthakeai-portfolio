import type { MetadataRoute } from "next";
import { guideArticles } from "./guides-data";
import { serviceOfferings } from "./services-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = "https://sarthakeai.com";
  const wave1Date = new Date("2026-12-27T00:00:00.000Z");

  const guideEntries: MetadataRoute.Sitemap = guideArticles.map((guide) => ({
    url: new URL(`/guides/${guide.slug}`, siteUrl).href,
    lastModified: new Date(`${guide.modifiedDate}T00:00:00.000Z`),
  }));

  return [
    { url: `${siteUrl}/`, lastModified: wave1Date },
    { url: `${siteUrl}/services`, lastModified: wave1Date },
    { url: `${siteUrl}/pricing`, lastModified: wave1Date },
    { url: `${siteUrl}/pricing/test-edit`, lastModified: wave1Date },
    { url: `${siteUrl}/pricing/retainer`, lastModified: wave1Date },
    ...serviceOfferings.map((service) => ({
      url: new URL(`/services/${service.slug}`, siteUrl).href,
      lastModified: wave1Date,
    })),
    { url: `${siteUrl}/services/video-editor-india`, lastModified: wave1Date },
    { url: `${siteUrl}/tools/editing-cost-calculator`, lastModified: wave1Date },
    { url: `${siteUrl}/guides`, lastModified: wave1Date },
    ...guideEntries,
    { url: `${siteUrl}/work`, lastModified: wave1Date },
    { url: `${siteUrl}/work/shorts`, lastModified: wave1Date },
    {
      url: `${siteUrl}/work/21st-capital-introduction`,
      lastModified: wave1Date,
      videos: [
        {
          title: "Unlock Bitcoin's Potential - 21st Capital Brand Introduction",
          thumbnail_loc: `${siteUrl}/work/21st-capital/21st-capital-intro-poster.webp`,
          description:
            "One-minute presenter-led company introduction for 21st Capital combining custom 2D financial diagrams, motion graphics, and sound design.",
          content_loc: `${siteUrl}/work/21st-capital/21st-capital-intro-preview.mp4`,
          duration: 61,
          publication_date: "2026-05-10T00:00:00Z",
        },
      ],
    },
    { url: `${siteUrl}/work/xiaomi-13-pro-review`, lastModified: new Date("2026-12-27T00:00:00.000Z") },
    { url: `${siteUrl}/work/motion-brand-animation`, lastModified: wave1Date },
    { url: `${siteUrl}/work/21st-capital-interview`, lastModified: wave1Date },
  ];
}
