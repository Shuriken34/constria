import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://constria.ro/", changeFrequency: "monthly", priority: 1 },
    { url: "https://constria.ro/lucrari/", changeFrequency: "monthly", priority: 0.8 },
    { url: "https://constria.ro/calculator/", changeFrequency: "monthly", priority: 0.8 },
  ];
}
