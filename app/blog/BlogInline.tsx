import type { CSSProperties, ReactNode } from "react";
import Link from "@/app/components/SafeLink";

export function renderBlogInline(value: string, linkStyle?: CSSProperties): ReactNode[] {
  const tokens = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokens.exec(value)) !== null) {
    if (match.index > cursor) nodes.push(value.slice(cursor, match.index));
    const token = match[0];

    if (token.startsWith("**")) {
      nodes.push(<strong key={`${match.index}-strong`} style={linkStyle}>{renderBlogInline(token.slice(2, -2), linkStyle)}</strong>);
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        const href = link[2].startsWith("https://sikumna.com") ? link[2].slice("https://sikumna.com".length) || "/" : link[2];
        const external = href.startsWith("http");
        nodes.push(external
          ? <a key={`${match.index}-link`} href={href} target="_blank" rel="noreferrer" style={linkStyle}>{renderBlogInline(link[1], linkStyle)}</a>
          : <Link key={`${match.index}-link`} href={href} style={linkStyle}>{renderBlogInline(link[1], linkStyle)}</Link>);
      }
    }
    cursor = match.index + token.length;
  }

  if (cursor < value.length) nodes.push(value.slice(cursor));
  return nodes;
}
