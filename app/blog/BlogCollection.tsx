"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import Link from "@/app/components/SafeLink";
import BlogThumbnail from "./BlogThumbnail";
import styles from "./blog.module.css";

export type BlogPreview = {
  slug: string;
  title: string;
  description: string;
  category: string;
  image: string;
  imageAlt: string;
  date: string;
  formattedDate: string;
  readingTime: number;
};

export default function BlogCollection({ articles }: { articles: BlogPreview[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(articles.map((article) => article.category)))], [articles]);
  const showDiscovery = articles.length >= 4 || categories.length > 3;
  const filtered = articles.filter((article) => {
    const matchesCategory = category === "All" || article.category === category;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || `${article.title} ${article.description} ${article.category}`.toLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  });

  return <>
    {showDiscovery && <div className={styles.discoveryBar}>
      <div className={styles.categoryFilters}>{categories.map((item) => <button type="button" aria-pressed={category === item} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div>
      <label className={styles.blogSearch}><Search size={17} /><span className="sr-only">Search articles</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search articles" /></label>
    </div>}
    <div className={styles.grid}>{filtered.map((article, index) => <article className={styles.card} key={article.slug}>
      <Link className={styles.cardLink} href={`/blog/${article.slug}`} aria-label={`Read ${article.title}`}>
        <BlogThumbnail src={article.image} alt={article.imageAlt} priority={index < 3} />
        <div className={styles.cardBody}>
          <span className={styles.cardCategory}>{article.category}</span>
          <h2>{article.title}</h2>
          <p>{article.description}</p>
          <div className={styles.cardMeta}><time dateTime={article.date}>{article.formattedDate}</time><span>{article.readingTime} min read</span></div>
        </div>
      </Link>
    </article>)}</div>
    {showDiscovery && filtered.length === 0 && <p className={styles.noResults}>No articles match your search yet.</p>}
  </>;
}
