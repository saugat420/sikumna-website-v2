import Image from "next/image";
import styles from "./blog.module.css";

export default function BlogAuthorCard({ author }: { author: string }) {
  return <aside className={styles.authorCard} aria-label={`About ${author}`}>
    <div className={styles.authorImage}><Image src="/images/about/saugat-basnet.jpg" alt={author} fill sizes="72px" /></div>
    <div><span>Written by</span><h2>{author}</h2><p>Founder of Sikumna Nepal. Saugat writes practical guides to help learners build useful skills for work, business and everyday life.</p></div>
  </aside>;
}
