import type { MetadataRoute } from "next";
import { blogArticles } from "@/data/blogArticles";
import { masterclasses } from "@/data/masterclasses";
import { programs } from "@/data/programs";

const siteUrl = "https://sikumna.com";

const publicRoutes = [
  "",
  "/programs",
  "/blog",
  "/free-masterclasses",
  "/free-courses/digital-marketing",
  "/free-dm-course",
  "/ai-marketing-masterclass",
  "/events/ai-marketing-masterclass",
  "/events/english-fluency-workshop",
  "/stories",
  "/about",
  "/help-center",
  "/faq",
  "/refund-policy",
  "/terms",
  "/privacy-policy",
  "/edit-with-claude-workflow",
  "/payment-aml",
  "/payment-sen",
  "/payment-ucap",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const programRoutes = programs.map((program) => `/programs/${program.slug}`);
  const masterclassRoutes = masterclasses.map((masterclass) => `/free-masterclasses/${masterclass.slug}`);
  const articleEntries: MetadataRoute.Sitemap = blogArticles
    .filter((article) => article.published && !article.noIndex)
    .map((article) => ({
      url: `${siteUrl}/blog/${article.slug}`,
      lastModified: article.updatedAt ?? article.publishedAt,
    }));

  const routeEntries = [...publicRoutes, ...programRoutes, ...masterclassRoutes].map((route) => ({
    url: route ? `${siteUrl}${route}` : `${siteUrl}/`,
  }));

  return [...routeEntries, ...articleEntries];
}
