"use client";

import Image from "next/image";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import styles from "./blog.module.css";

export default function BlogThumbnail({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  return <div className={styles.thumbnailFrame}>
    <span className={styles.thumbnailFallback} aria-hidden="true"><BookOpen size={30} /></span>
    {!failed && <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw" onError={() => setFailed(true)} />}
  </div>;
}
