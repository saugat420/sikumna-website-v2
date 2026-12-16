import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import test from "node:test";

async function render(path = "/", headers = {}) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, { headers: { accept: "text/html", ...headers } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

const routeMatrix = [
  "/", "/programs", "/programs/digital-marketing", "/programs/ai-powered-digital-marketing",
  "/programs/personal-branding", "/programs/communication", "/programs/personal-finance", "/programs/english-fluency",
  "/free-masterclasses", "/free-masterclasses/freelancing-101", "/free-masterclasses/seo-masterclass",
  "/free-masterclasses/ecommerce-masterclass", "/free-masterclasses/client-acquisition-masterclass",
  "/free-masterclasses/freelancing-to-agency-blueprint", "/free-courses/digital-marketing", "/free-dm-course", "/free-dm-course/thank-you",
  "/ai-marketing-masterclass", "/ai-marketing-masterclass/thank-you", "/blog", "/blog/free-digital-marketing-course-in-nepal", "/stories", "/about",
  "/help-center", "/faq", "/refund-policy", "/terms", "/privacy-policy",
  "/events/ai-marketing-masterclass", "/events/english-fluency-workshop",
  "/payment-aml", "/payment-sen", "/payment-ucap",
  "/robots.txt", "/sitemap.xml",
];

test("serves a crawler-safe robots.txt", async () => {
  const response = await render("/robots.txt", { accept: "text/plain" });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/plain\b/i);

  const content = await response.text();
  assert.match(content, /User-Agent: \*/i);
  assert.match(content, /Allow: \//);
  assert.match(content, /Allow: \/_next\/static\//);
  assert.match(content, /Allow: \/_next\/image/);
  assert.match(content, /Disallow: \/api\//);
  assert.match(content, /Disallow: \/admin\//);
  assert.match(content, /Disallow: \/internal\//);
  assert.match(content, /Disallow: \/__debug/);
  assert.match(content, /Sitemap: https:\/\/sikumna\.com\/sitemap\.xml/);
  assert.doesNotMatch(content, /Disallow:\s*\/\s*$/m);
  assert.doesNotMatch(content, /Disallow:\s*\/(?:programs|free-masterclasses|stories|about|blog)/);
  assert.doesNotMatch(content, /Disallow:.*(?:thank-you|thanks)/);
});

test("serves a complete canonical XML sitemap", async () => {
  const response = await render("/sitemap.xml", { accept: "application/xml" });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^(?:application|text)\/xml\b/i);

  const content = await response.text();
  assert.match(content, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(content, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);

  const expectedUrls = [
    "https://sikumna.com/",
    "https://sikumna.com/programs",
    "https://sikumna.com/blog",
    "https://sikumna.com/blog/free-digital-marketing-course-in-nepal",
    "https://sikumna.com/programs/digital-marketing",
    "https://sikumna.com/programs/ai-powered-digital-marketing",
    "https://sikumna.com/programs/personal-branding",
    "https://sikumna.com/programs/communication",
    "https://sikumna.com/programs/personal-finance",
    "https://sikumna.com/programs/english-fluency",
    "https://sikumna.com/free-masterclasses",
    "https://sikumna.com/free-masterclasses/freelancing-101",
    "https://sikumna.com/free-masterclasses/client-acquisition-masterclass",
    "https://sikumna.com/free-masterclasses/freelancing-to-agency-blueprint",
    "https://sikumna.com/free-masterclasses/ecommerce-masterclass",
    "https://sikumna.com/free-masterclasses/seo-masterclass",
    "https://sikumna.com/free-courses/digital-marketing",
    "https://sikumna.com/free-dm-course",
    "https://sikumna.com/ai-marketing-masterclass",
    "https://sikumna.com/payment-aml",
    "https://sikumna.com/payment-sen",
    "https://sikumna.com/payment-ucap",
  ];
  expectedUrls.forEach((url) => assert.match(content, new RegExp(`<loc>${url}</loc>`)));

  const urls = [...content.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.equal(urls.length, new Set(urls).size, "sitemap URLs should be unique");
  assert.doesNotMatch(content, /localhost|\/api\/|\/thank-you|\/thanks|\/experts/);
});

test("publishes the approved article through the reusable SEO-ready blog system", async () => {
  const [response, articleResponse, missingArticle, articleData, publishingGuide] = await Promise.all([
    render("/blog"),
    render("/blog/free-digital-marketing-course-in-nepal"),
    render("/blog/not-a-real-article"),
    readFile(new URL("../data/blogArticles.ts", import.meta.url), "utf8"),
    readFile(new URL("../docs/BLOG_PUBLISHING.md", import.meta.url), "utf8"),
  ]);
  assert.equal(response.status, 200);
  assert.equal(articleResponse.status, 200);
  assert.equal(missingArticle.status, 404);
  const [html, article] = await Promise.all([response.text(), articleResponse.text()]);
  assert.match(html, /Practical Learning Blog \| Sikumna Nepal/);
  assert.match(html, /Free Digital Marketing Course in Nepal: Learn Digital Marketing in 30 Days/);
  assert.match(html, /December 3, 2026/);
  assert.match(html, /digital-marketing-course\.webp/);
  assert.doesNotMatch(html, /Useful articles are on the way/);
  assert.match(article, /Free Digital Marketing Course in Nepal \| Sikumna Nepal/);
  assert.match(article, /Join Sikumna’s free 30-day digital marketing course in Nepal/);
  assert.match(article, /rel="canonical" href="https:\/\/sikumna\.com\/blog\/free-digital-marketing-course-in-nepal"/);
  assert.match(article, /By\s*(?:<!-- -->)?\s*Saugat Basnet/);
  assert.match(article, /What Is Digital Marketing\?/);
  assert.match(article, /What Makes This Free Digital Marketing Course Different\?/);
  assert.match(article, /<table>/);
  assert.match(article, /href="\/free-dm-course"/);
  assert.match(article, /href="\/free-masterclasses\/seo-masterclass"/);
  assert.match(article, /href="\/programs\/digital-marketing"/);
  assert.match(article, /href="https:\/\/skillshop\.withgoogle\.com\/"/);
  assert.match(article, /href="https:\/\/www\.facebook\.com\/business\/learn"/);
  assert.match(article, /application\/ld\+json/);
  assert.match(article, /"@type":"BlogPosting"/);
  assert.match(article, /"mainEntityOfPage"/);
  assert.match(article, /digital-marketing-course\.webp/);
  assert.match(article, /30 Days\. Daily Video Lessons\. Practical Assignments\. Completely Free\./);
  assert.match(articleData, /seoTitle: string/);
  assert.match(articleData, /metaDescription: string/);
  assert.match(articleData, /featuredImage: string/);
  assert.match(articleData, /content: string/);
  assert.match(publishingGuide, /automatically/);
});

test("renders the reusable editorial blog system with accessible FAQs and navigation", async () => {
  const [listingResponse, articleResponse, styles, articleSource] = await Promise.all([
    render("/blog"),
    render("/blog/free-digital-marketing-course-in-nepal"),
    readFile(new URL("../app/blog/blog.module.css", import.meta.url), "utf8"),
    readFile(new URL("../app/blog/BlogArticleContent.tsx", import.meta.url), "utf8"),
  ]);
  const [listing, article] = await Promise.all([listingResponse.text(), articleResponse.text()]);

  assert.equal((listing.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((article.match(/<h1\b/g) ?? []).length, 1);
  assert.match(listing, /Digital Marketing/);
  assert.match(listing, /min read/);
  assert.match(article, /In this article/);
  assert.match(article, /id="what-is-digital-marketing"/);
  assert.match(article, /<details/);
  assert.match(article, /Is there a free digital marketing course in Nepal\?/);
  assert.match(article, /"@type":"FAQPage"/);
  assert.match(article, /Copy link/);
  assert.match(article, /Written by/);
  assert.match(article, /style="color:#fff"[^>]*><strong style="color:#fff">Join the 30-Day Free Digital Marketing Course Now<\/strong>/);
  assert.match(styles, /\.listingHero h1\{[^}]*font-size:38px/);
  assert.match(styles, /\.articleHeader h1\{[^}]*font-size:36px/);
  assert.match(styles, /@media\(max-width:700px\)[\s\S]*\.articleHeader h1\{font-size:28px/);
  assert.match(articleSource, /BlogFaqAccordion/);
});

test("server-renders the complete Sikumna homepage", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /Sikumna Nepal \| Learn Skills That Matter for Real Life/);
  assert.match(html, /Practical live mentorship, expert-led programs and free masterclasses designed to help you build skills you can use in your career, business and everyday life\./);
  assert.match(html, /Learn skills that/);
  assert.match(html, /A skill for your next chapter/);
  assert.match(html, /Start learning for free/);
  assert.doesNotMatch(html, /Learn from people who actually do the work/);
  assert.match(html, /Om Sarbottam Pudasaini/);
  assert.doesNotMatch(html, /how-number/);
  assert.doesNotMatch(html, /href="\/experts|Learn from people who actually do the work/);
  assert.match(html, /From curiosity to real-world skill/);
  assert.match(html, /What do you want to learn next/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("renders both event registration landing pages", async () => {
  const [aiResponse, englishResponse] = await Promise.all([
    render("/events/ai-marketing-masterclass"),
    render("/events/english-fluency-workshop"),
  ]);

  assert.equal(aiResponse.status, 200);
  assert.equal(englishResponse.status, 200);

  const [aiHtml, englishHtml] = await Promise.all([aiResponse.text(), englishResponse.text()]);
  assert.match(aiHtml, /Learn AI Marketing From Scratch In 90 Mins \| Sikumna Nepal/);
  assert.match(aiHtml, /Reserve My Free Seat/);
  assert.match(aiHtml, /Registration is free; seats are kept limited/);
  assert.match(aiHtml, /Walk away with a clear AI marketing roadmap/);
  assert.match(aiHtml, /A live learning journey/);
  assert.match(aiHtml, /Frequently asked questions/);
  assert.doesNotMatch(aiHtml, /\/og\.png/);
  assert.match(englishHtml, /Speak English Confidently in Daily Life \| Sikumna Nepal/);
  assert.match(englishHtml, /Join the FREE English Fluency Workshop/);
  assert.match(englishHtml, /Reserve My FREE Seat/);
  assert.match(englishHtml, /Start speaking English confidently today/);
  assert.match(englishHtml, /A live learning journey/);
  assert.match(englishHtml, /Frequently asked questions/);
  assert.doesNotMatch(englishHtml, /\/og\.png/);
});

test("renders the three redesigned payment journeys and their short links", async () => {
  const [amlResponse, senResponse, ucapResponse, aiShortcut, senShortcut, ucapShortcut] = await Promise.all([
    render("/payment-aml"), render("/payment-sen"), render("/payment-ucap"),
    render("/ai"), render("/sen"), render("/ucap"),
  ]);

  [amlResponse, senResponse, ucapResponse].forEach((response) => assert.equal(response.status, 200));
  const [aml, sen, ucap] = await Promise.all([amlResponse.text(), senResponse.text(), ucapResponse.text()]);
  assert.match(aml, /AI Marketing Launchpad/);
  assert.match(aml, /Rs 19,999/);
  assert.match(aml, /9818268586/);
  assert.match(sen, /English Fluency Launchpad/);
  assert.match(sen, /Rs 9,999/);
  assert.match(ucap, /U\.S\. Client Accelerator/);
  assert.match(ucap, /04001040255516/);
  assert.match(ucap, /RAJU B\.P\.O\. SOLUTIONS PVT LTD/);

  assert.equal(aiShortcut.status, 307);
  assert.equal(aiShortcut.headers.get("location"), "/payment-aml");
  assert.equal(senShortcut.status, 307);
  assert.equal(senShortcut.headers.get("location"), "/payment-sen");
  assert.equal(ucapShortcut.status, 307);
  assert.equal(ucapShortcut.headers.get("location"), "/payment-ucap");
});

test("renders the structured learning and program journeys without account gates", async () => {
  const responses = await Promise.all([
    render("/free-masterclasses"), render("/free-masterclasses/freelancing-101"),
    render("/programs"), render("/programs/ai-powered-digital-marketing"), render("/free-courses/digital-marketing"),
  ]);
  responses.forEach((response) => assert.equal(response.status, 200));
  const html = await Promise.all(responses.map((response) => response.text()));
  assert.match(html[0], /Learn Practical Skills for Free/);
  assert.match(html[0], /Free Digital Marketing Course/);
  assert.ok(html[0].indexOf("Free Digital Marketing Course") < html[0].indexOf("Freelancing 101"), "the free course should be listed before masterclasses");
  assert.match(html[1], /Free to watch—no account or sign-in required/);
  assert.match(html[2], /A skill for your next chapter/);
  assert.match(html[3], /Ask about this cohort/);
  assert.match(html[4], /No account required/);
  assert.doesNotMatch(html.join("\n"), /Create Your Sikumna Account|Welcome Back|Sign In/);
});

test("keeps the complete digital marketing course public", async () => {
  const [courseResponse, homeResponse, learningResponse, courseData, accordion] = await Promise.all([
    render("/free-courses/digital-marketing"),
    render("/"), render("/free-masterclasses"),
    readFile(new URL("../data/courses.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/components/CourseLessonAccordion.tsx", import.meta.url), "utf8"),
  ]);
  assert.equal(courseResponse.status, 200);
  const course = await courseResponse.text();
  assert.match(course, /Welcome to Digital Marketing/);
  assert.match(course, /Your Next Steps in Digital Marketing/);
  assert.match(course, /No account required/);
  assert.doesNotMatch(course, /\/sign-in|\/register|Demo Learner/);
  const [home, learning] = await Promise.all([homeResponse.text(), learningResponse.text()]);
  assert.match(home, /Must Watch/);
  assert.match(learning, /Free complete course/);
  assert.ok(home.indexOf("Free Digital Marketing Course") < home.indexOf("Freelancing 101"));
  assert.ok(learning.indexOf("Free Digital Marketing Course") < learning.indexOf("Freelancing 101"));
  assert.equal((courseData.match(/^ {2}".+",$/gm) ?? []).length, 30);
  assert.match(accordion, /aria-expanded=\{isOpen\}/);
  assert.match(accordion, /setOpenLesson\(isOpen \? "" : lesson\.id\)/);
});

test("renders the free digital marketing course landing page", async () => {
  const [response, thanksResponse] = await Promise.all([render("/free-dm-course"), render("/free-dm-course/thank-you")]);
  assert.equal(response.status, 200);
  assert.equal(thanksResponse.status, 200);
  const [html, thanks] = await Promise.all([response.text(), thanksResponse.text()]);
  assert.match(html, /Learn Digital<br\/>Marketing in/);
  assert.match(html, /One video in your email every day/);
  assert.match(html, /How the 30-day course works/);
  assert.match(html, /Join the FREE 30-Day Course/);
  assert.match(html, /action="https:\/\/form\.flodesk\.com\/forms\/6952526d047e037ff4b248c7\/submit"/);
  assert.match(html, /name="firstName"/);
  assert.match(html, /name="confirm_email_address"/);
  assert.match(html, /Back to homepage/);
  assert.match(thanks, /You’re in!/);
  assert.match(thanks, /Check your inbox for your first lesson/);
  assert.match(thanks, /Back to homepage/);
  assert.doesNotMatch(thanks, /Your learning journey|Don’t just watch\. Take action/);
  assert.doesNotMatch(`${html}\n${thanks}`, /Switch to dark mode|Open menu|Primary navigation/);
});

test("submits the preserved landing form to Flodesk before redirecting", async () => {
  const [formSource, routeSource, home, library] = await Promise.all([
    readFile(new URL("../app/free-dm-course/CourseLandingForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/flodesk/free-dm-course/route.ts", import.meta.url), "utf8"),
    render("/").then((response) => response.text()),
    render("/free-masterclasses").then((response) => response.text()),
  ]);
  assert.match(formSource, /fetch\("\/api\/flodesk\/free-dm-course"/);
  assert.match(formSource, /window\.location\.assign\(new URL\("\/free-dm-course\/thank-you"/);
  assert.match(routeSource, /form\.flodesk\.com\/forms\/6952526d047e037ff4b248c7\/submit/);
  assert.match(routeSource, /new URLSearchParams\(\{ firstName, email, confirm_email_address: "" \}\)/);
  assert.match(home, /href="\/free-dm-course"[^>]*>Start free course/);
  assert.doesNotMatch(home, /No account required/);
  assert.match(library, /href="\/free-dm-course"/);
  assert.doesNotMatch(library, /No sign-up or login required/);
});

test("renders and connects the AI Marketing Masterclass registration journey", async () => {
  const [landingResponse, thanksResponse, aliasResponse, formSource, routeSource] = await Promise.all([
    render("/ai-marketing-masterclass"),
    render("/ai-marketing-masterclass/thank-you"),
    render("/ai-marketing-masterclass/thanks"),
    readFile(new URL("../app/ai-marketing-masterclass/AiMasterclassForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/flodesk/ai-marketing-masterclass/route.ts", import.meta.url), "utf8"),
  ]);
  assert.equal(landingResponse.status, 200);
  assert.equal(thanksResponse.status, 200);
  assert.equal(aliasResponse.status, 308);
  assert.equal(aliasResponse.headers.get("location"), "/ai-marketing-masterclass/thank-you");
  const [landing, thanks] = await Promise.all([landingResponse.text(), thanksResponse.text()]);
  assert.match(landing, /Learn AI Marketing From Scratch/);
  assert.match(landing, /20th December at 8 PM/);
  assert.match(landing, /What you’ll learn in the masterclass/);
  assert.match(landing, /Keep the human strategy/);
  assert.match(landing, /saugat-basnet\.jpg/);
  assert.match(landing, /Reserve My Free Seat/);
  assert.match(landing, /name="fields\.whatsapp"/);
  assert.match(landing, /data-flodesk-form-id="6a0056f54d292a1f518a517b"/);
  assert.match(landing, /action="https:\/\/form\.flodesk\.com\/forms\/6a0056f54d292a1f518a517b\/submit"/);
  assert.doesNotMatch(landing, /20th September|Only 100 Seats|seats remaining/i);
  assert.match(thanks, /You’re registered/);
  assert.match(thanks, /Complete Zoom Registration/);
  assert.match(thanks, /Join WhatsApp Group/);
  assert.match(thanks, /1193138612/);
  assert.match(thanks, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(formSource, /fetch\("\/api\/flodesk\/ai-marketing-masterclass"/);
  assert.match(formSource, /window\.location\.assign\(new URL\("\/ai-marketing-masterclass\/thank-you"/);
  assert.doesNotMatch(formSource, /Sparkles/);
  assert.match(routeSource, /form\.flodesk\.com\/forms\/6a0056f54d292a1f518a517b\/submit/);
  assert.match(routeSource, /"fields\.whatsapp": whatsapp/);
  assert.doesNotMatch(`${landing}\n${thanks}`, /Switch to dark mode|Open menu|Primary navigation/);
});

test("every route in the complete route matrix renders", async () => {
  const responses = await Promise.all(routeMatrix.map((path) => render(path)));
  responses.forEach((response, index) => assert.equal(response.status, 200, `${routeMatrix[index]} should render`));
  const missing = await render("/programs/not-a-real-program");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /We couldn’t find this page/);
  const removedExperts = await render("/experts");
  assert.equal(removedExperts.status, 404);
});

test("redirects AMM resources to the shared Google Doc", async () => {
  const response = await render("/amm-resources");
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "https://docs.google.com/document/d/1MpRQoNeBITDw5bRFXEeUywcGYaNrXngzEnvXS1TsDjs/edit?tab=t.ptbws68o9v4e");
});

test("renders the requested support content and removes unfinished footer items", async () => {
  const [privacy, refund, help, faq, terms, home] = await Promise.all([
    render("/privacy-policy"), render("/refund-policy"), render("/help-center"),
    render("/faq"), render("/terms"), render("/"),
  ]).then((responses) => Promise.all(responses.map((response) => response.text())));
  assert.match(privacy, /Last updated: October 16, 2026/);
  assert.match(refund, /7-day refund policy/);
  assert.match(help, /support@sikumna\.com/);
  assert.match(faq, /What is Sikumna Nepal/);
  assert.match(terms, /Learning outcomes/);
  assert.doesNotMatch(home, /Coming soon|Careers/);
});

test("renders the redesigned mission-led About page", async () => {
  const response = await render("/about");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Practical education for/);
  assert.match(html, /What can you actually do/);
  assert.match(html, /1 million Nepalese/);
  assert.match(html, /Practical learning for real life/);
  assert.match(html, /Experienced Trainers &amp; Experts/);
  assert.match(html, /Saugat Basnet/);
  assert.match(html, /Raina Byanjankar/);
  assert.match(html, /\/images\/about\/saugat-basnet\.jpg/);
  assert.match(html, /\/images\/about\/raina-byanjankar\.jpg/);
  assert.equal((html.match(/<figure/g) ?? []).length, 2);
  assert.match(html, /href="\/programs"/);
  assert.match(html, /href="\/free-masterclasses"/);
  assert.match(html, /Open menu/);
  assert.match(html, /Switch to dark mode/);
});

test("loads one consent-aware GA4 container globally", async () => {
  const [layoutSource, analyticsSource, configSource] = await Promise.all([
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/GoogleAnalytics.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/analytics.ts", import.meta.url), "utf8"),
  ]);

  assert.match(layoutSource, /<GoogleAnalytics \/>/);
  assert.match(layoutSource, /analytics_storage:'denied'/);
  assert.match(analyticsSource, /googletagmanager\.com\/gtm\.js/);
  assert.match(analyticsSource, /script\.async = true/);
  assert.match(analyticsSource, /document\.head\.appendChild\(script\)/);
  assert.match(analyticsSource, /send_page_view: false/);
  assert.match(analyticsSource, /globalPrivacyControl/);
  assert.match(analyticsSource, /doNotTrack/);
  assert.match(analyticsSource, /localStorage/);
  assert.match(analyticsSource, /usePathname/);
  assert.match(analyticsSource, /"event", "page_view"/);
  assert.match(analyticsSource, /send_to: GA_MEASUREMENT_ID/);
  assert.match(analyticsSource, /prerenderingchange/);
  assert.match(analyticsSource, /activationStart/);
  assert.match(analyticsSource, /pagereveal/);
  assert.match(analyticsSource, /handleInternalLink/);
  assert.match(analyticsSource, /popstate/);
  assert.match(configSource, /G-H32XSXXZE3/);
  assert.match(configSource, /GTM-5LPNHGMV/);
  assert.equal((configSource.match(/G-H32XSXXZE3/g) ?? []).length, 1);
  assert.equal((configSource.match(/GTM-5LPNHGMV/g) ?? []).length, 1);
});

test("every rendered internal link resolves to a real route or section", async () => {
  const pages = await Promise.all(routeMatrix.map(async (path) => ({ path, html: await (await render(path)).text() })));
  const hrefs = new Set();
  for (const { html } of pages) {
    for (const match of html.matchAll(/href="([^"]+)"/g)) if (match[1].startsWith("/") && !match[1].startsWith("/_next/")) hrefs.add(match[1]);
  }
  for (const href of hrefs) {
    const url = new URL(href, "http://localhost");
    if (/\.(?:css|ico|jpe?g|png|svg|webp|woff2?)$/i.test(url.pathname)) continue;
    const response = await render(url.pathname);
    assert.ok(response.status < 400, `${href} should resolve`);
  }
  const home = pages.find((page) => page.path === "/")?.html ?? "";
  const aiEvent = pages.find((page) => page.path === "/events/ai-marketing-masterclass")?.html ?? "";
  assert.match(home, /id="events"/);
  assert.match(aiEvent, /id="reserve"/);
});

test("masterclass cards open their public detail pages", async () => {
  const source = await readFile(new URL("../app/components/MasterclassLink.tsx", import.meta.url), "utf8");
  assert.match(source, /SafeLink/);
  assert.match(source, /href=\{`\/free-masterclasses\/\$\{slug\}`\}/);
  assert.doesNotMatch(source, /preventDefault|mockAuthProvider|router\.push/);
});

test("uses the supplied artwork and simplified learning detail pages", async () => {
  const [home, programsPage, programDetail, masterclassDetail, header] = await Promise.all([
    render("/"), render("/programs"), render("/programs/digital-marketing"),
    render("/free-masterclasses/client-acquisition-masterclass"),
    readFile(new URL("../app/components/LiveMasterclassMenu.tsx", import.meta.url), "utf8"),
  ]);
  const [homeHtml, programsHtml, programHtml, masterclassHtml] = await Promise.all([home, programsPage, programDetail, masterclassDetail].map((response) => response.text()));
  assert.match(programsHtml, /digital-marketing\.webp/);
  assert.match(homeHtml, /freelancing\.webp/);
  assert.match(homeHtml, /https:\/\/ai\.sikumna\.com\//);
  assert.match(homeHtml, /https:\/\/sen\.sikumna\.com\//);
  assert.match(homeHtml, /ai-marketing-masterclass\.webp/);
  assert.match(homeHtml, /english-fluency-workshop\.webp/);
  assert.doesNotMatch(programHtml, /Your Trainer|About the trainer/);
  assert.doesNotMatch(masterclassHtml, /About This Masterclass|What You’ll Learn|About the trainer/);
  assert.match(header, /AI Marketing Masterclass/);
  assert.match(header, /English Fluency Workshop/);
});

test("applies the latest content and readability refinements", async () => {
  const [homeResponse, programsResponse, masterclassesResponse, masterclassResponse, storiesResponse, refundResponse, programSource] = await Promise.all([
    render("/"), render("/programs"), render("/free-masterclasses"),
    render("/free-masterclasses/seo-masterclass"), render("/stories"), render("/refund-policy"),
    readFile(new URL("../app/components/ProgramDirectory.tsx", import.meta.url), "utf8"),
  ]);
  const [home, programs, masterclasses, masterclass, stories, refund] = await Promise.all(
    [homeResponse, programsResponse, masterclassesResponse, masterclassResponse, storiesResponse, refundResponse].map((response) => response.text()),
  );

  assert.match(programs, /Live cohort/);
  assert.doesNotMatch(programs, /Learn live, together/);
  assert.match(programSource, /<i aria-hidden="true" \/>Live cohort/);
  assert.doesNotMatch(masterclasses, /Saugat Basnet|Rajan Adhikari|Prakriti Tamang/);
  assert.doesNotMatch(masterclass, /Saugat Basnet|Rajan Adhikari|Prakriti Tamang/);
  assert.doesNotMatch(home, /Google review · (?:\d+ months ago|a year ago)/);
  assert.doesNotMatch(stories, /Google review · (?:\d+ months ago|a year ago)/);
  assert.match(refund, /refund-policy-copy/);
  assert.match(home, /From curiosity to real-world skill/);
});

test("keeps all supplied content artwork optimized", async () => {
  const paths = [
    "../public/content/programs/digital-marketing.webp", "../public/content/programs/ai-powered-digital-marketing.webp",
    "../public/content/programs/personal-branding.webp", "../public/content/programs/communication.webp",
    "../public/content/programs/personal-finance.webp", "../public/content/programs/english-fluency.webp",
    "../public/content/masterclasses/freelancing.webp", "../public/content/masterclasses/seo.webp",
    "../public/content/masterclasses/ecommerce.webp", "../public/content/masterclasses/personal-branding.webp",
    "../public/content/masterclasses/social-media-marketing.webp",
    "../public/content/live-events/ai-marketing-masterclass.webp",
    "../public/content/live-events/english-fluency-workshop.webp",
    "../public/content/courses/digital-marketing-course.webp",
  ];
  const sizes = await Promise.all(paths.map((path) => stat(new URL(path, import.meta.url)).then((file) => file.size)));
  assert.ok(sizes.every((size) => size < 70_000), "each supplied artwork asset should remain under 70 KB");
  assert.ok(sizes.reduce((sum, size) => sum + size, 0) < 430_000, "all supplied artwork should remain under 430 KB");
});

test("uses production-safe native navigation instead of the broken hosted link runtime", async () => {
  const [safeLink, header, footer] = await Promise.all([
    readFile(new URL("../app/components/SafeLink.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/SiteHeader.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/SiteFooter.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(safeLink, /return <a href=\{href\}/);
  assert.match(header, /from "\.\/SafeLink"/);
  assert.match(footer, /from "\.\/SafeLink"/);
  assert.doesNotMatch(`${header}\n${footer}`, /next\/link|useRouter|router\.push/);
});

test("keeps page imagery within the performance budget", async () => {
  const paths = [
    "../public/generated/events/ai-marketing-masterclass-hero.webp",
    "../public/generated/events/english-fluency-workshop-hero.webp",
    "../public/generated/mentors/anita-karki.webp",
    "../public/generated/mentors/prakriti-tamang.webp",
    "../public/generated/mentors/rajan-adhikari.webp",
    "../public/generated/mentors/saurav-shrestha.webp",
    "../public/generated/icons/ai-marketing-launchpad.webp",
    "../public/generated/icons/english-fluency.webp",
    "../public/generated/icons/freelancing.webp",
    "../public/generated/icons/seo.webp",
    "../public/generated/icons/ecommerce.webp",
    "../public/generated/icons/personal-branding.webp",
    "../public/generated/icons/social-media.webp",
    "../public/generated/icons/ai-masterclass.webp",
    "../public/generated/icons/english-workshop.webp",
  ];
  const sizes = await Promise.all(paths.map((path) => stat(new URL(path, import.meta.url)).then((file) => file.size)));
  assert.ok(sizes.every((size) => size < 100_000), "each page image should remain under 100 KB");
  assert.ok(sizes.reduce((sum, size) => sum + size, 0) < 700_000, "all primary page imagery should remain under 700 KB");
  const brandSource = await readFile(new URL("../app/components/BrandLogo.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(brandSource, /next\/image|brand-logo-light|brand-logo-dark/);
});

test("keeps the shared design system, assets, and responsive implementation in place", async () => {
  const [page, home, layout, css, packageJson, designSystem, designSystemDocs, architecture, eventPage] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/HomeClient.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/components/DesignSystem.tsx", import.meta.url), "utf8"),
    readFile(new URL("../DESIGN_SYSTEM.md", import.meta.url), "utf8"),
    readFile(new URL("../ARCHITECTURE.md", import.meta.url), "utf8"),
    readFile(new URL("../app/events/EventLandingPage.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<HomeClient \/>/);
  assert.match(home, /const events/);
  assert.match(home, /learnerReviews/);
  assert.doesNotMatch(home, /ReviewerIdentity/);
  assert.match(home, /ProgramDirectory/);
  assert.doesNotMatch(layout, /className="dark"/);
  assert.match(layout, /colorScheme: "light"/);
  assert.doesNotMatch(layout, /prefers-color-scheme/);
  assert.doesNotMatch(layout, /next\/headers|generateMetadata/);
  assert.match(layout, /saved==='dark'\?'dark':'light'/);
  assert.match(layout, /type="speculationrules"/);
  assert.match(css, /@media\(max-width:620px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /html\.dark/);
  assert.match(designSystem, /export function Container/);
  assert.match(designSystem, /fit = "contain"/);
  assert.match(designSystemDocs, /Future-page checklist/);
  assert.match(architecture, /Open learning access/);
  assert.doesNotMatch(eventPage, /event-hero-art/);
  assert.doesNotMatch(eventPage, /RotatingWords|event-animated-line/);
  assert.doesNotMatch(eventPage, /ReviewerIdentity/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);

  await Promise.all([
    access(new URL("../public/sikumna-logo-optimized.png", import.meta.url)),
    access(new URL("../public/images/brand/sikumna-logo-dark-optimized.png", import.meta.url)),
    access(new URL("../public/generated/sikumna-hero-v3.png", import.meta.url)),
    access(new URL("../public/generated/icons/ai-marketing-launchpad.webp", import.meta.url)),
    access(new URL("../public/generated/icons/learn-live.png", import.meta.url)),
    access(new URL("../public/generated/mentors/prakriti-tamang.webp", import.meta.url)),
    access(new URL("../public/generated/events/ai-marketing-masterclass-hero.webp", import.meta.url)),
    access(new URL("../public/generated/events/english-fluency-workshop-hero.webp", import.meta.url)),
    access(new URL("../public/og.png", import.meta.url)),
    access(new URL("../public/og.jpg", import.meta.url)),
  ]);
});

test("publishes accurate technical SEO signals and structured data", async () => {
  const [homeResponse, programsResponse, programResponse, courseResponse, freeThanksResponse] = await Promise.all([
    render("/"),
    render("/programs"),
    render("/programs/digital-marketing"),
    render("/free-courses/digital-marketing"),
    render("/free-dm-course/thank-you"),
  ]);
  const [home, programs, program, course, freeThanks] = await Promise.all([
    homeResponse.text(), programsResponse.text(), programResponse.text(), courseResponse.text(), freeThanksResponse.text(),
  ]);
  assert.match(home, /"@type":"Organization"/);
  assert.match(home, /"@type":"WebSite"/);
  assert.match(home, /og\.jpg/);
  assert.match(programs, /<h1[^>]*>A skill for your next chapter\.<\/h1>/);
  assert.match(program, /"@type":"Course"/);
  assert.match(course, /"isAccessibleForFree":true/);
  assert.match(freeThanks, /<meta name="robots" content="noindex, nofollow"/);
});

test("keeps recorded learning public and removes learner authentication", async () => {
  const [playback, environment, homepage, header, packageJson] = await Promise.all([
    readFile(new URL("../app/api/masterclasses/[slug]/playback/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
    readFile(new URL("../app/HomeClient.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/SiteHeader.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(playback, /auth|getUser|email_confirmed_at/i);
  assert.match(playback, /cache-control": "public, max-age=300/);
  assert.doesNotMatch(environment, /SUPABASE|BREVO|SERVICE_ROLE/i);
  assert.doesNotMatch(packageJson, /@supabase/);
  assert.doesNotMatch(header, /AccountMenu|Sign In|Create Account/);
  assert.match(homepage, /Radio size=\{19\}/);
  assert.match(homepage, /MessagesSquare size=\{19\}/);
  assert.match(homepage, /BriefcaseBusiness size=\{19\}/);
  assert.match(homepage, /Target size=\{19\}/);

  const [playbackResponse, signInResponse, registerResponse, accountResponse] = await Promise.all([
    render("/api/masterclasses/freelancing-101/playback"),
    render("/sign-in"), render("/register"), render("/account"),
  ]);
  assert.equal(playbackResponse.status, 200);
  assert.match(await playbackResponse.text(), /DLUSVDidHqc/);
  assert.equal(signInResponse.status, 404);
  assert.equal(registerResponse.status, 404);
  assert.equal(accountResponse.status, 404);
});

test("publishes every supplied masterclass video and removes retired masterclasses", async () => {
  const playerSource = await readFile(new URL("../app/components/MasterclassExperience.tsx", import.meta.url), "utf8");
  const expectedVideos = new Map([
    ["freelancing-101", "DLUSVDidHqc"],
    ["client-acquisition-masterclass", "dMtglTBOu4E"],
    ["freelancing-to-agency-blueprint", "GXXJjfv4pAo"],
    ["ecommerce-masterclass", "ylRZKb8HhMg"],
  ]);

  for (const [slug, youtubeId] of expectedVideos) {
    const [pageResponse, playbackResponse] = await Promise.all([
      render(`/free-masterclasses/${slug}`),
      render(`/api/masterclasses/${slug}/playback`),
    ]);
    assert.equal(pageResponse.status, 200, `${slug} page should render`);
    assert.equal(playbackResponse.status, 200, `${slug} video should load`);
    assert.match(await playbackResponse.text(), new RegExp(youtubeId));
  }

  const [library, removedBranding, removedSocial] = await Promise.all([
    render("/free-masterclasses").then((response) => response.text()),
    render("/free-masterclasses/personal-branding-masterclass"),
    render("/free-masterclasses/social-media-marketing"),
  ]);
  assert.doesNotMatch(library, /Personal Branding Masterclass|Social Media Marketing/);
  assert.equal(removedBranding.status, 404);
  assert.equal(removedSocial.status, 404);
  assert.match(playerSource, /controls: 0/);
  assert.match(playerSource, /aria-label="Video timeline"/);
  assert.match(playerSource, /Pause video/);
  assert.match(playerSource, /seekTo\(seconds, true\)/);
  assert.match(playerSource, /i\.ytimg\.com\/vi\/\$\{masterclass\.youtubeId\}\/0\.jpg/);
  assert.match(playerSource, /controls: 0/);
});

test("keeps masterclass pages spacious with a landscape player at every viewport", async () => {
  const [library, detail, css] = await Promise.all([
    readFile(new URL("../app/free-masterclasses/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/free-masterclasses/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(library, /free-learning-page/);
  assert.match(library, /free-learning-content/);
  assert.match(detail, /watch-page/);
  assert.match(css, /\.watch-page \.video-shell\{[^}]*aspect-ratio:16\/9/);
  assert.match(css, /@media\(max-width:620px\)[\s\S]*\.watch-page \.video-shell[^}]*aspect-ratio:16\/9/);
  assert.match(css, /\.watch-page \.related-content\{padding:96px 0 0\}/);
});
