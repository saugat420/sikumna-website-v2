import type { Metadata } from "next";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { guideHtml } from "./guide-content";
import "./guide.css";

export const metadata: Metadata = {
  title: "Edit Videos with Claude | Complete Beginner Guide | Sikumna Nepal",
  description: "A complete beginner-friendly workflow for editing Instagram Reels with Claude, Remotion and ChatGPT, including copy-and-paste prompts.",
  alternates: { canonical: "/edit-with-claude-workflow" },
};

const anchoredGuide = guideHtml
  .replace('<!-- 2. THE WHOLE JOURNEY -->\n<section', '<!-- 2. THE WHOLE JOURNEY -->\n<section id="roadmap"')
  .replace('<!-- 4. STEP 1 -->\n<section', '<!-- 4. STEP 1 -->\n<section id="setup"')
  .replace('<!-- 8. STEP 6 -->\n<section', '<!-- 8. STEP 6 -->\n<section id="workflow"')
  .replace('<!-- 11. GOLDEN RULES -->\n<section', '<!-- 11. GOLDEN RULES -->\n<section id="golden-rules"')
  .replace('<!-- 12. TROUBLESHOOTING -->\n<section', '<!-- 12. TROUBLESHOOTING -->\n<section id="troubleshooting"')
  .replace('<!-- 13. CHEAT SHEET -->\n<section', '<!-- 13. CHEAT SHEET -->\n<section id="prompts"');

const firstSectionEnd = anchoredGuide.indexOf("</section>") + "</section>".length;
const heroHtml = anchoredGuide.slice(0, firstSectionEnd);
const guideBodyHtml = anchoredGuide.slice(firstSectionEnd);

const guideLinks = [
  ["Roadmap", "#roadmap"],
  ["Get set up", "#setup"],
  ["Editing workflow", "#workflow"],
  ["Golden rules", "#golden-rules"],
  ["Quick fixes", "#troubleshooting"],
  ["All prompts", "#prompts"],
];

export default function EditWithClaudeWorkflowPage() {
  return <>
    <SiteHeader />
    <main className="claude-guide-shell">
      <article className="claude-guide claude-guide-hero" dangerouslySetInnerHTML={{ __html: heroHtml }} />
      <nav className="claude-guide-nav" aria-label="Guide sections">
        <div>{guideLinks.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</div>
      </nav>
      <article className="claude-guide claude-guide-body" dangerouslySetInnerHTML={{ __html: guideBodyHtml }} />
    </main>
    <SiteFooter />
  </>;
}
