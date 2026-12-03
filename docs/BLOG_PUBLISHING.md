# Publishing a Sikumna blog article with Codex

Blog articles use one source of truth: `data/blogArticles.ts`.

Ask Codex to add a new article to the `blogArticles` array with:

- a unique lowercase, hyphenated `slug`;
- the visible `title` and card `description`;
- a 16:9 `featuredImage` path and descriptive `featuredImageAlt`;
- `author`, ISO `publishedAt` date, and optional `updatedAt` date;
- a unique `seoTitle` and `metaDescription`;
- `published: true` when the article is ready;
- optional `noIndex: true` when search engines should not index it;
- article `content` written in the supported Markdown format: H2/H3 headings, paragraphs, bold text, links, bullet lists and tables.

Codex should also add the optimized featured image under `public/`, then run lint, both production builds, the route tests and a responsive visual check.

When `published` is `true`, the article automatically:

1. appears as a card on `/blog`;
2. receives its own page at `/blog/[slug]`;
3. receives its SEO title, description and canonical URL;
4. enters `/sitemap.xml` unless `noIndex` is true.

Set `published: false` while drafting. Drafts do not appear on the listing page, do not resolve as public article pages and do not enter the sitemap.
