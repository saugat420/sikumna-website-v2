export type ArticleOutlineItem = {
  id: string;
  label: string;
  level: 2 | 3;
  lineIndex: number;
  includeInToc: boolean;
};

function plainText(value: string) {
  return value
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_`>#]/g, "")
    .trim();
}

function baseSlug(value: string) {
  return plainText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}

export function getArticleOutline(content: string) {
  const used = new Map<string, number>();
  const outline: ArticleOutlineItem[] = [];
  let insideFaq = false;

  content.trim().split("\n").forEach((line, lineIndex) => {
    const match = line.trim().match(/^(##|###)\s+(.+)$/);
    if (!match) return;

    const level = match[1] === "##" ? 2 : 3;
    const label = plainText(match[2]);
    if (level === 2) insideFaq = /frequently asked questions/i.test(label);
    const base = baseSlug(label);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);

    outline.push({
      id: count === 0 ? base : `${base}-${count + 1}`,
      label,
      level,
      lineIndex,
      includeInToc: level === 2 || !insideFaq,
    });
  });

  return outline;
}

export function calculateReadingTime(content: string) {
  const words = plainText(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function extractFaqs(content: string) {
  const lines = content.trim().split("\n");
  const faqs: { question: string; answer: string }[] = [];
  let insideFaq = false;
  let current: { question: string; answer: string[] } | null = null;

  function saveCurrent() {
    if (!current) return;
    const answer = plainText(current.answer.join(" "));
    if (answer) faqs.push({ question: current.question, answer });
    current = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      if (insideFaq) saveCurrent();
      insideFaq = /frequently asked questions/i.test(plainText(h2[1]));
      continue;
    }
    if (!insideFaq) continue;

    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      saveCurrent();
      current = { question: plainText(h3[1]), answer: [] };
    } else if (line && current) {
      current.answer.push(line);
    }
  }
  if (insideFaq) saveCurrent();
  return faqs;
}

export function formatBlogDate(value: string) {
  return new Intl.DateTimeFormat("en-NP", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}
