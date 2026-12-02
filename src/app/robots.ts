import type { MetadataRoute } from "next";
import { brand } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/cart"] },
    sitemap: new URL("/sitemap.xml", brand.siteUrl).toString(),
  };
}
