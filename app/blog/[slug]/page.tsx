import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { blogArticles, getBlogArticle } from "@/data/blogArticles";
import { Badge, Container } from "@/app/components/DesignSystem";
import SiteFooter from "@/app/components/SiteFooter";
import SiteHeader from "@/app/components/SiteHeader";
import Link from "@/app/components/SafeLink";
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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NP", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const article = getBlogArticle((await params).slug);
  if (!article) notFound();

  return <><SiteHeader /><main className={styles.articlePage}><Container className={styles.articleShell}>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/blog">Blog</Link><span aria-hidden="true">/</span><span>{article.title}</span></nav>
    <header className={styles.articleHeader}><Badge>Sikumna Blog</Badge><h1>{article.title}</h1><p>{article.description}</p><div className={styles.articleMeta}><span>By {article.author}</span><span><time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time></span></div></header>
    <div className={styles.heroImage}><Image src={article.featuredImage} alt={article.featuredImageAlt} fill priority sizes="(max-width: 920px) 100vw, 880px" /></div>
    <article className={styles.articleBody}>{article.content.map((block, index) => {
      if (block.type === "heading") return <h2 key={index}>{block.text}</h2>;
      if (block.type === "list") return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
      if (block.type === "quote") return <blockquote key={index}>{block.text}</blockquote>;
      return <p key={index}>{block.text}</p>;
    })}</article>
  </Container></main><SiteFooter /></>;
}
