import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/marketing/docs-content";
import { POSTS } from "@/lib/marketing/blog-content";
import { TOOLS } from "@/lib/marketing/tools-content";
import { USES } from "@/lib/marketing/uses-content";
import { LEGAL_DOCS } from "@/lib/legal/content";
import { siteUrl } from "@/lib/site";

/** Only pages worth finding in search. A date is given only where we know it:
 *  stamping every page with the build time teaches Google to ignore the field. */
export default function sitemap(): MetadataRoute.Sitemap {
  const at = (path: string, date?: string) => ({
    url: `${siteUrl()}${path}`,
    ...(date ? { lastModified: date } : {}),
  });
  return [
    at(""),
    at("/pricing"),
    at("/tools"),
    ...TOOLS.map((t) => at(`/tools/${t.slug}`, t.updated)),
    at("/uses"),
    ...USES.map((u) => at(`/uses/${u.slug}`, u.updated)),
    at("/blog"),
    ...POSTS.map((p) => at(`/blog/${p.slug}`, p.date)),
    at("/docs"),
    ...DOCS.map((d) => at(`/docs/${d.slug}`)),
    ...LEGAL_DOCS.map((d) => at(`/${d.slug}`)),
  ];
}
