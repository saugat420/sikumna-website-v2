import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/_next/static/", "/_next/image"],
      disallow: [
        "/api/",
        "/admin/",
        "/internal/",
        "/__debug",
        "/ai-marketing-masterclass/thank-you",
        "/ai-marketing-masterclass/thanks",
        "/free-dm-course/thank-you",
      ],
    },
    sitemap: "https://sikumna.com/sitemap.xml",
  };
}
