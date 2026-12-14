"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import styles from "./payment.module.css";

export default function CopyDetailButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return <button className={styles.copyButton} type="button" onClick={copyValue} aria-label={`Copy ${label}`}>
    {copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy</>}
  </button>;
}
