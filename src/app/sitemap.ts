import type { MetadataRoute } from "next";
import { PATHS, SITE_URL } from "@/content/seo";

const abs = (path: string) => SITE_URL + (path === "/" ? "" : path);
const languages = { en: abs(PATHS.en), ar: abs(PATHS.ar), "x-default": abs(PATHS.en) };

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: abs(PATHS.en), lastModified, changeFrequency: "monthly", priority: 1, alternates: { languages } },
    { url: abs(PATHS.ar), lastModified, changeFrequency: "monthly", priority: 0.9, alternates: { languages } },
  ];
}
