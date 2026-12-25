import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/qrcodes", "/sets", "/billing", "/account", "/admin", "/print/", "/files/", "/f/", "/p/"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
