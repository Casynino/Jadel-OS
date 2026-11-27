import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  // a testing deployment shows sample prices: keep it out of search results
  if (process.env.TEST_DATA === "on") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/login"] }], sitemap: `${SITE.url}/sitemap.xml` };
}
