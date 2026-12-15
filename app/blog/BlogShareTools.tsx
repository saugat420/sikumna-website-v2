"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import styles from "./blog.module.css";

export default function BlogShareTools({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    let copiedSuccessfully = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        copiedSuccessfully = true;
      }
    } catch {
      copiedSuccessfully = false;
    }
    if (!copiedSuccessfully) {
      const field = document.createElement("textarea");
      field.value = window.location.href;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      copiedSuccessfully = document.execCommand("copy");
      field.remove();
    }
    if (!copiedSuccessfully) {
      window.prompt("Copy this article link:", window.location.href);
      return;
    }
    if (copiedSuccessfully) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  async function share() {
    if (navigator.share) await navigator.share({ title, url: window.location.href });
    else await copyLink();
  }

  return <div className={styles.shareTools} aria-label="Share article">
    <button type="button" onClick={share}><Share2 size={16} /> Share</button>
    <button type="button" onClick={copyLink}>{copied ? <Check size={16} /> : <Link2 size={16} />}{copied ? "Copied" : "Copy link"}</button>
  </div>;
}
