import { Fragment, type ReactNode } from "react";
import BlogFaqAccordion, { type BlogFaqItem } from "./BlogFaqAccordion";
import { renderBlogInline } from "./BlogInline";
import { getArticleOutline } from "./blogUtils";
import styles from "./blog.module.css";

const blockStart = /^(#{2,3})\s|^[-*]\s|^\d+[.)]\s|^\||^>\s|^!\[/;
const tableDivider = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/;

function cells(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
}

function parseFaqItems(lines: string[], startIndex: number) {
  const items: BlogFaqItem[] = [];
  let index = startIndex;
  let current: BlogFaqItem | null = null;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (/^##\s+/.test(line)) break;
    const question = line.match(/^###\s+(.+)$/);
    if (question) {
      if (current) items.push(current);
      current = { question: question[1], answer: [] };
    } else if (line && current) {
      current.answer.push(line);
    }
    index += 1;
  }
  if (current) items.push(current);
  return { items, nextIndex: index };
}

export default function BlogArticleContent({ content }: { content: string }) {
  const lines = content.trim().split("\n");
  const outline = getArticleOutline(content);
  const headingIds = new Map(outline.map((item) => [item.lineIndex, item.id]));
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }

    const heading = line.match(/^(##|###)\s+(.+)$/);
    if (heading) {
      const id = headingIds.get(index);
      if (heading[1] === "##" && /frequently asked questions/i.test(heading[2])) {
        blocks.push(<h2 id={id} key={index}>{renderBlogInline(heading[2])}</h2>);
        const faq = parseFaqItems(lines, index + 1);
        blocks.push(<BlogFaqAccordion items={faq.items} key={`faq-${index}`} />);
        index = faq.nextIndex;
        continue;
      }
      blocks.push(heading[1] === "##"
        ? <h2 id={id} key={index}>{renderBlogInline(heading[2])}</h2>
        : <h3 id={id} key={index}>{renderBlogInline(heading[2])}</h3>);
      index += 1;
      continue;
    }

    if (/^[-*]\s/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s/, ""));
        index += 1;
      }
      blocks.push(<ul key={`list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{renderBlogInline(item)}</li>)}</ul>);
      continue;
    }

    if (/^\d+[.)]\s/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+[.)]\s/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+[.)]\s/, ""));
        index += 1;
      }
      blocks.push(<ol key={`ordered-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{renderBlogInline(item)}</li>)}</ol>);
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
      blocks.push(<div className={styles.tableWrap} key={`table-${index}`}><table><thead><tr>{headers.map((header) => <th key={header}>{renderBlogInline(header)}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{renderBlogInline(cell)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("> ")) {
        quote.push(lines[index].trim().slice(2));
        index += 1;
      }
      blocks.push(<blockquote key={`quote-${index}`}>{renderBlogInline(quote.join(" "))}</blockquote>);
      continue;
    }

    const image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      blocks.push(<figure className={styles.articleFigure} key={`image-${index}`}><img src={image[2]} alt={image[1]} /><figcaption>{image[1]}</figcaption></figure>);
      index += 1;
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !blockStart.test(lines[index].trim())) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    const paragraphText = paragraph.join(" ");
    const isCta = /^\[\*\*.+\*\*\]\([^)]+\)$/.test(paragraphText);
    blocks.push(isCta
      ? <aside className={styles.inlineCta} key={`cta-${index}`}><span>Ready to take the next step?</span>{renderBlogInline(paragraphText, { color: "#fff" })}</aside>
      : <p key={`paragraph-${index}`}>{renderBlogInline(paragraphText)}</p>);
  }

  return <>{blocks.map((block, blockIndex) => <Fragment key={blockIndex}>{block}</Fragment>)}</>;
}
