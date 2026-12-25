import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app/", "/api/", "/auth/", "/oauth/", "/report/"] }],
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
