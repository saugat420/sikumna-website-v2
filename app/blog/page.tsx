import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { getPublishedBlogArticles } from "@/data/blogArticles";
import { Container } from "@/app/components/DesignSystem";
import SiteFooter from "@/app/components/SiteFooter";
import SiteHeader from "@/app/components/SiteHeader";
import Link from "@/app/components/SafeLink";
import BlogCollection from "./BlogCollection";
import { calculateReadingTime, formatBlogDate } from "./blogUtils";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Practical Learning Blog | Sikumna Nepal",
  description: "Practical ideas and guidance to help you build useful skills for your career, business and everyday life.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const articles = getPublishedBlogArticles();
  const previews = articles.map((article) => ({
    slug: article.slug,
    title: article.title,
    description: article.description,
    category: article.category,
    image: article.featuredImage,
    imageAlt: article.featuredImageAlt,
    date: article.publishedAt,
    formattedDate: formatBlogDate(article.publishedAt),
    readingTime: calculateReadingTime(article.content),
  }));

  return <><SiteHeader /><main className={styles.blogPage}>
    <section className={styles.listingHero}>
      <Container><span>Sikumna Blog</span><h1>Practical ideas for learning and growth</h1><p>Clear, useful guides to help you build skills for your career, business and everyday life.</p></Container>
    </section>
    <Container className={styles.content}>
      {articles.length > 0 ? <BlogCollection articles={previews} /> : <section className={styles.empty} aria-labelledby="blog-empty-title"><span className={styles.emptyIcon}><BookOpen aria-hidden="true" /></span><h2 id="blog-empty-title">Useful articles are on the way.</h2><p>We’re preparing practical guides worth your time. Until then, explore our free learning resources and start building a useful skill today.</p><Link className="ds-button ds-button-primary" href="/free-masterclasses">Explore Free Learning</Link></section>}
    </Container>
  </main><SiteFooter /></>;
}
