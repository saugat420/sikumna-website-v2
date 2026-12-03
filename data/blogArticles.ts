export type BlogArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string };

export type BlogArticle = {
  slug: string;
  title: string;
  description: string;
  featuredImage: string;
  featuredImageAlt: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
  seoTitle: string;
  metaDescription: string;
  published: boolean;
  noIndex?: boolean;
  content: BlogArticleBlock[];
};

// Codex adds future articles here. Published records automatically appear on
// /blog, receive a /blog/[slug] page and enter /sitemap.xml when indexable.
export const blogArticles: BlogArticle[] = [];

export function getPublishedBlogArticles() {
  return blogArticles
    .filter((article) => article.published)
    .sort((first, second) => second.publishedAt.localeCompare(first.publishedAt));
}

export function getBlogArticle(slug: string) {
  return blogArticles.find((article) => article.slug === slug && article.published);
}
