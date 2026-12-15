import type { ReactNode } from "react";
import Link from "@/app/components/SafeLink";

export function renderBlogInline(value: string): ReactNode[] {
  const tokens = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokens.exec(value)) !== null) {
    if (match.index > cursor) nodes.push(value.slice(cursor, match.index));
    const token = match[0];

    if (token.startsWith("**")) {
      nodes.push(<strong key={`${match.index}-strong`}>{renderBlogInline(token.slice(2, -2))}</strong>);
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        const href = link[2].startsWith("https://sikumna.com") ? link[2].slice("https://sikumna.com".length) || "/" : link[2];
        const external = href.startsWith("http");
        nodes.push(external
          ? <a key={`${match.index}-link`} href={href} target="_blank" rel="noreferrer">{renderBlogInline(link[1])}</a>
          : <Link key={`${match.index}-link`} href={href}>{renderBlogInline(link[1])}</Link>);
      }
    }
    cursor = match.index + token.length;
  }

  if (cursor < value.length) nodes.push(value.slice(cursor));
  return nodes;
}
