import { Fragment, type ReactNode } from "react";
import Link from "@/app/components/SafeLink";
import styles from "./blog.module.css";

const blockStart = /^(#{2,3})\s|^-\s|^\|/;
const tableDivider = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/;

function renderInline(value: string): ReactNode[] {
  const tokens = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokens.exec(value)) !== null) {
    if (match.index > cursor) nodes.push(value.slice(cursor, match.index));
    const token = match[0];

    if (token.startsWith("**")) {
      nodes.push(<strong key={`${match.index}-strong`}>{renderInline(token.slice(2, -2))}</strong>);
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        const href = link[2].startsWith("https://sikumna.com") ? link[2].slice("https://sikumna.com".length) || "/" : link[2];
        const external = href.startsWith("http");
        nodes.push(external
          ? <a key={`${match.index}-link`} href={href} target="_blank" rel="noreferrer">{renderInline(link[1])}</a>
          : <Link key={`${match.index}-link`} href={href}>{renderInline(link[1])}</Link>);
      }
    }
    cursor = match.index + token.length;
  }

  if (cursor < value.length) nodes.push(value.slice(cursor));
  return nodes;
}

function cells(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
}

export default function BlogArticleContent({ content }: { content: string }) {
  const lines = content.trim().split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }

    const heading = line.match(/^(##|###)\s+(.+)$/);
    if (heading) {
      blocks.push(heading[1] === "##" ? <h2 key={index}>{renderInline(heading[2])}</h2> : <h3 key={index}>{renderInline(heading[2])}</h3>);
      index += 1;
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("- ")) {
        items.push(lines[index].trim().slice(2));
        index += 1;
      }
      blocks.push(<ul key={`list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>)}</ul>);
      continue;
    }

    if (line.startsWith("|") && index + 1 < lines.length && tableDivider.test(lines[index + 1].trim())) {
      const headers = cells(line);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        rows.push(cells(lines[index]));
        index += 1;
      }
      blocks.push(<div className={styles.tableWrap} key={`table-${index}`}><table><thead><tr>{headers.map((header) => <th key={header}>{renderInline(header)}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{renderInline(cell)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !blockStart.test(lines[index].trim())) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push(<p key={`paragraph-${index}`}>{renderInline(paragraph.join(" "))}</p>);
  }

  return <>{blocks.map((block, blockIndex) => <Fragment key={blockIndex}>{block}</Fragment>)}</>;
}
