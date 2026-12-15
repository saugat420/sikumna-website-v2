import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { blogArticles, getBlogArticle, getPublishedBlogArticles } from "@/data/blogArticles";
import { Container } from "@/app/components/DesignSystem";
import SiteFooter from "@/app/components/SiteFooter";
import SiteHeader from "@/app/components/SiteHeader";
import Link from "@/app/components/SafeLink";
import BlogArticleContent from "../BlogArticleContent";
import BlogAuthorCard from "../BlogAuthorCard";
import BlogCollection from "../BlogCollection";
import BlogShareTools from "../BlogShareTools";
import BlogTableOfContents from "../BlogTableOfContents";
import { calculateReadingTime, extractFaqs, formatBlogDate, getArticleOutline } from "../blogUtils";
import styles from "../blog.module.css";

export function generateStaticParams() {
  return blogArticles.filter((article) => article.published).map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const article = getBlogArticle((await params).slug);
  if (!article) return {};

  return {
    title: article.seoTitle,
    description: article.metaDescription,
    alternates: { canonical: `/blog/${article.slug}` },
    robots: article.noIndex ? { index: false, follow: true } : undefined,
    openGraph: { title: article.seoTitle, description: article.metaDescription, type: "article", publishedTime: article.publishedAt, modifiedTime: article.updatedAt, authors: [article.author], images: [{ url: article.featuredImage, alt: article.featuredImageAlt }] },
    twitter: { card: "summary_large_image", title: article.seoTitle, description: article.metaDescription, images: [article.featuredImage] },
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const article = getBlogArticle((await params).slug);
  if (!article) notFound();

  const readingTime = calculateReadingTime(article.content);
  const outline = getArticleOutline(article.content);
  const tocItems = outline.filter((item) => item.includeInToc);
  const faqs = extractFaqs(article.content);
  const related = getPublishedBlogArticles().filter((item) => item.slug !== article.slug && item.category === article.category).slice(0, 3);
  const canonicalUrl = `https://sikumna.com/blog/${article.slug}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.metaDescription,
    image: `https://sikumna.com${article.featuredImage}`,
    author: { "@type": "Person", name: article.author },
    publisher: { "@type": "Organization", name: "Sikumna Nepal", url: "https://sikumna.com" },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    inLanguage: "en",
    isAccessibleForFree: true,
    timeRequired: `PT${readingTime}M`,
  };
  const faqSchema = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
  } : null;
  const relatedPreviews = related.map((item) => ({ slug: item.slug, title: item.title, description: item.description, category: item.category, image: item.featuredImage, imageAlt: item.featuredImageAlt, date: item.publishedAt, formattedDate: formatBlogDate(item.publishedAt), readingTime: calculateReadingTime(item.content) }));

  return <><SiteHeader /><main className={styles.articlePage}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
    {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />}
    <Container className={styles.articleShell}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Blog</Link><span aria-hidden="true">/</span><span>{article.title}</span></nav>
      <header className={styles.articleHeader}><span className={styles.articleCategory}>{article.category}</span><h1>{article.title}</h1><p>{article.description}</p><div className={styles.articleMeta}><span>By {article.author}</span><span><time dateTime={article.publishedAt}>{formatBlogDate(article.publishedAt)}</time></span><span>{readingTime} min read</span></div><BlogShareTools title={article.title} /></header>
      <figure className={styles.heroImage}><Image src={article.featuredImage} alt={article.featuredImageAlt} fill priority sizes="(max-width: 920px) 100vw, 960px" /></figure>
      <div className={styles.articleLayout}>
        {tocItems.length > 0 && <BlogTableOfContents items={tocItems} />}
        <article className={styles.articleBody}><BlogArticleContent content={article.content} /><BlogAuthorCard author={article.author} /></article>
      </div>
      {relatedPreviews.length > 0 && <section className={styles.relatedSection}><div><span>Keep learning</span><h2>Related articles</h2></div><BlogCollection articles={relatedPreviews} /></section>}
    </Container>
  </main><SiteFooter /></>;
}
