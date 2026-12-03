export type BlogArticleSitemapRecord = {
  slug: string;
  published: boolean;
  noIndex?: boolean;
  publishedAt?: string;
  updatedAt?: string;
};

// Keep future blog article pages and the sitemap on the same source of truth.
// Published, indexable records added here are included in /sitemap.xml automatically.
export const blogArticles: BlogArticleSitemapRecord[] = [];
