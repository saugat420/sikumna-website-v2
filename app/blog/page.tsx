import type { Metadata } from "next";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { getPublishedBlogArticles } from "@/data/blogArticles";
import { Container } from "@/app/components/DesignSystem";
import InnerPageHero from "@/app/components/InnerPageHero";
import SiteFooter from "@/app/components/SiteFooter";
import SiteHeader from "@/app/components/SiteHeader";
import Link from "@/app/components/SafeLink";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Practical Learning Blog | Sikumna Nepal",
  description: "Practical ideas and guidance to help you build useful skills for your career, business and everyday life.",
  alternates: { canonical: "/blog" },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NP", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

export default function BlogPage() {
  const articles = getPublishedBlogArticles();

  return <><SiteHeader /><main>
    <InnerPageHero eyebrow="Sikumna Blog" title="Ideas You Can Put Into Practice" description="Clear, useful guidance for building skills in your career, business and everyday life." />
    <Container className={styles.content}>
      {articles.length > 0 ? <div className={styles.grid}>{articles.map((article) => <article className={styles.card} key={article.slug}>
        <Link className={styles.cardImage} href={`/blog/${article.slug}`} aria-label={`Read ${article.title}`}><Image src={article.featuredImage} alt={article.featuredImageAlt} fill sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw" /></Link>
        <div className={styles.cardBody}><time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time><Link href={`/blog/${article.slug}`}><h2>{article.title}</h2></Link><p>{article.description}</p><Link href={`/blog/${article.slug}`}>Read article</Link></div>
      </article>)}</div> : <section className={styles.empty} aria-labelledby="blog-empty-title"><span className={styles.emptyIcon}><BookOpen aria-hidden="true" /></span><h2 id="blog-empty-title">Useful articles are on the way.</h2><p>We’re preparing practical guides worth your time. Until then, explore our free learning resources and start building a useful skill today.</p><Link className="ds-button ds-button-primary" href="/free-masterclasses">Explore Free Learning</Link></section>}
    </Container>
  </main><SiteFooter /></>;
}
