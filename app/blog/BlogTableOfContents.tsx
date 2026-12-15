"use client";

import { useEffect, useState } from "react";
import type { ArticleOutlineItem } from "./blogUtils";
import styles from "./blog.module.css";

export default function BlogTableOfContents({ items }: { items: ArticleOutlineItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActiveId(visible[0].target.id);
    }, { rootMargin: "-18% 0px -68% 0px", threshold: [0, 1] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  const links = <>{items.map((item) => <a className={item.level === 3 ? styles.tocSubLink : undefined} href={`#${item.id}`} aria-current={activeId === item.id ? "location" : undefined} key={item.id}>{item.label}</a>)}</>;

  return <>
    <aside className={styles.desktopToc} aria-label="Table of contents"><strong>In this article</strong><nav>{links}</nav></aside>
    <details className={styles.mobileToc}><summary>In this article</summary><nav>{links}</nav></details>
  </>;
}
