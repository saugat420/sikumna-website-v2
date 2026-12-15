import { renderBlogInline } from "./BlogInline";
import styles from "./blog.module.css";

export type BlogFaqItem = { question: string; answer: string[] };

export default function BlogFaqAccordion({ items }: { items: BlogFaqItem[] }) {
  return <div className={styles.faqList}>{items.map((item) => <details className={styles.faqItem} key={item.question}>
    <summary><span>{item.question}</span><i aria-hidden="true" /></summary>
    <div className={styles.faqAnswer}><div>{item.answer.map((paragraph, index) => <p key={index}>{renderBlogInline(paragraph)}</p>)}</div></div>
  </details>)}</div>;
}
