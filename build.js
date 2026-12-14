const fs = require("fs");
const path = require("path");

const matter = require("gray-matter");
const { marked } = require("marked");
const sanitizeHtml = require("sanitize-html");

// ======================================================
// CONFIGURATION
// ======================================================

const ROOT = __dirname;

const CONTENT_DIR = path.join(ROOT, "content");
const PUBLIC_DIR = path.join(ROOT, "public");

const SITE_URL = "https://ebook25.pages.dev";

const SITE_NAME = "Ebook25";

const CONTACT_EMAIL = "unlockvungtau@gmail.com";

const CURRENT_YEAR = new Date().getFullYear();

const GENERATED_PAGES = [];

const applications = [];

// ======================================================
// MARKDOWN CONFIGURATION
// ======================================================

marked.setOptions({
    gfm: true,
    breaks: false
});

// ======================================================
// UTILITIES
// ======================================================

function ensureDirectory(dir) {
    fs.mkdirSync(dir, { recursive: true });
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function normalizeDate(value) {

    if (!value) {
        return new Date().toISOString().slice(0, 10);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toISOString().slice(0, 10);
}

function formatDate(value) {

    const date = normalizeDate(value);

    const parts = date.split("-");

    if (parts.length !== 3) {
        return date;
    }

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function readMarkdown(filePath) {

    const source = fs.readFileSync(filePath, "utf8");

    return matter(source);
}

function renderMarkdown(markdown) {

    const html = marked.parse(markdown || "");

    return sanitizeHtml(html, {

        allowedTags: [
            ...sanitizeHtml.defaults.allowedTags,

            "img",
            "h1",
            "h2",
            "h3",
            "h4",
            "table",
            "thead",
            "tbody",
            "tr",
            "th",
            "td",
            "details",
            "summary"
        ],

        allowedAttributes: {

            a: ["href", "name", "target", "rel"],

            img: [
                "src",
                "alt",
                "title",
                "width",
                "height",
                "loading"
            ],

            "*": ["id", "class"]
        },

        allowedSchemes: [
            "http",
            "https",
            "mailto"
        ],

        transformTags: {

            "a": sanitizeHtml.simpleTransform(
                "a",
                {
                    rel: "noopener noreferrer"
                },
                true
            )
        }

    });
}

// ======================================================
// PAGE STYLE
// ======================================================

function getStyles() {

    return `
<style>

:root {
    --primary: #263b65;
    --secondary: #64748b;
    --background: #f5f7fb;
    --border: #e5e7eb;
}

* {
    box-sizing: border-box;
}

body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    background: var(--background);
    color: #273142;
    line-height: 1.75;
}

header {
    background: white;
    border-bottom: 1px solid var(--border);
}

.header-inner {
    max-width: 1100px;
    margin: auto;
    padding: 18px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.logo {
    font-size: 24px;
    font-weight: 800;
    color: var(--primary);
    text-decoration: none;
}

nav a {
    color: #475569;
    text-decoration: none;
    margin-left: 22px;
    font-size: 14px;
}

nav a:hover {
    color: var(--primary);
}

.container {
    max-width: 900px;
    margin: 45px auto;
    padding: 45px;
    background: white;
    border: 1px solid var(--border);
    border-radius: 12px;
}

h1, h2, h3, h4 {
    color: var(--primary);
    line-height: 1.4;
}

h1 {
    font-size: 32px;
}

h2 {
    margin-top: 35px;
    font-size: 23px;
}

p {
    margin: 16px 0;
}

a {
    color: #2563eb;
}

ul, ol {
    padding-left: 25px;
}

li {
    margin-bottom: 8px;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
}

th, td {
    border: 1px solid var(--border);
    padding: 10px;
    text-align: left;
}

th {
    background: #f1f5f9;
}

.updated {
    color: var(--secondary);
    font-size: 13px;
}

.application-name {
    color: var(--secondary);
    font-size: 16px;
    margin-top: -8px;
}

footer {
    background: white;
    border-top: 1px solid var(--border);
    padding: 30px 20px;
    text-align: center;
    color: var(--secondary);
    font-size: 13px;
}

footer a {
    text-decoration: none;
    margin: 0 8px;
}

@media(max-width: 650px) {

    .header-inner {
        flex-direction: column;
        gap: 12px;
    }

    nav a {
        margin: 0 8px;
    }

    .container {
        margin: 15px;
        padding: 24px 20px;
    }

    h1 {
        font-size: 26px;
    }

    h2 {
        font-size: 21px;
    }

    table {
        display: block;
        overflow-x: auto;
    }

}

</style>
`;
}

// ======================================================
// COMMON HTML LAYOUT
// ======================================================

function createLayout(options) {

    const {
        title,
        description,
        application,
        updated,
        content,
        canonical
    } = options;

    const safeTitle = escapeHTML(title);

    const safeDescription = escapeHTML(description);

    const safeApplication = escapeHTML(application);

    const safeUpdated = escapeHTML(updated);

    return `<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width, initial-scale=1">

<title>${safeTitle} | ${SITE_NAME}</title>

<meta name="description"
content="${safeDescription}">

<meta name="robots" content="index, follow">

<link rel="canonical"
href="${escapeHTML(canonical)}">

<meta property="og:type" content="website">

<meta property="og:title"
content="${safeTitle}">

<meta property="og:description"
content="${safeDescription}">

<meta property="og:url"
content="${escapeHTML(canonical)}">

<meta property="og:site_name"
content="${SITE_NAME}">

${getStyles()}

</head>

<body>

<header>

<div class="header-inner">

<a class="logo" href="/">Ebook25</a>

<nav>

<a href="/">Home</a>

<a href="/privacy/">Privacy</a>

<a href="/terms/">Terms</a>

</nav>

</div>

</header>

<main class="container">

<h1>${safeTitle}</h1>

<p class="application-name">
${safeApplication}
</p>

<p class="updated">
Last updated: ${safeUpdated}
</p>

<article>

${content}

</article>

</main>

<footer>

<p>
© ${CURRENT_YEAR} Ebook25. All rights reserved.
</p>

<p>

<a href="/">Home</a>

<a href="/privacy/">Privacy Policy</a>

<a href="/terms/">Terms of Service</a>

<a href="mailto:${CONTACT_EMAIL}">Contact</a>

</p>

</footer>

</body>

</html>`;
}

// ======================================================
// PROCESS MARKDOWN
// ======================================================

function processCollection(type) {

    const inputDir = path.join(CONTENT_DIR, type);

    const outputDir = path.join(PUBLIC_DIR, type);

    ensureDirectory(outputDir);

    if (!fs.existsSync(inputDir)) {

        console.log("Missing:", inputDir);

        return;
    }

    const files = fs.readdirSync(inputDir);

    for (const file of files) {

        if (!file.endsWith(".md")) continue;

        const inputFile = path.join(inputDir, file);

        const slug = path.basename(file, ".md");

        const outputFile = path.join(
            outputDir,
            `${slug}.html`
        );

        const parsed = readMarkdown(inputFile);

        const data = parsed.data;

        const title = data.title || "Ebook25";

        const application = data.application || SITE_NAME;

        const description = data.description ||
            `${title} - ${application}`;

        const updated = normalizeDate(data.updated);

        const content = renderMarkdown(parsed.content);

        const canonical =
            `${SITE_URL}/${type}/${slug}.html`;

        const html = createLayout({

            title,

            description,

            application,

            updated: formatDate(updated),

            content,

            canonical

        });

        fs.writeFileSync(outputFile, html, "utf8");

        GENERATED_PAGES.push(canonical);

        if (type === "privacy") {

            const termsFile = path.join(
                CONTENT_DIR,
                "terms",
                `${slug}.md`
            );

            applications.push({

                slug,

                title,

                application,

                description,

                updated,

                privacy: canonical,

                terms: fs.existsSync(termsFile)
                    ? `${SITE_URL}/terms/${slug}.html`
                    : null

            });

        }

        console.log("Generated:", outputFile);

    }

}

// ======================================================
// HOMEPAGE
// ======================================================

function generateHomepage() {

    const cards = applications.map(app => {

        return `
<div class="app-card">

<h2>${escapeHTML(app.application)}</h2>

<p>${escapeHTML(app.description)}</p>

<div class="app-links">

<a href="/privacy/${escapeHTML(app.slug)}.html">
Privacy Policy
</a>

${app.terms ? `
<a href="/terms/${escapeHTML(app.slug)}.html">
Terms of Service
</a>
` : ""}

</div>

</div>
`;

    }).join("");

    const html = `<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width, initial-scale=1">

<title>Ebook25 - Applications & Policies</title>

<meta name="description"
content="Official privacy policies and terms of service for Ebook25 applications.">

<meta name="robots" content="index, follow">

<link rel="canonical" href="${SITE_URL}/">

${getStyles()}

<style>

.hero {
    text-align: center;
    padding: 55px 20px;
    background: #263b65;
    color: white;
}

.hero h1 {
    color: white;
    font-size: 38px;
}

.hero p {
    color: #dbeafe;
}

.apps {
    max-width: 1050px;
    margin: 40px auto;
    padding: 0 20px;
}

.app-card {
    background: white;
    border: 1px solid var(--border);
    padding: 25px;
    border-radius: 12px;
    margin-bottom: 18px;
}

.app-card h2 {
    margin-top: 0;
}

.app-links {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
    margin-top: 20px;
}

.app-links a {
    text-decoration: none;
    font-weight: 600;
}

</style>

</head>

<body>

<header>

<div class="header-inner">

<a class="logo" href="/">Ebook25</a>

<nav>

<a href="/">Home</a>

<a href="/privacy/">Privacy</a>

<a href="/terms/">Terms</a>

</nav>

</div>

</header>

<section class="hero">

<h1>Ebook25</h1>

<p>
Discover our applications and official policies.
</p>

</section>

<main class="apps">

<h2>Our Applications</h2>

${cards || "<p>No applications available.</p>"}

</main>

<footer>

<p>
© ${CURRENT_YEAR} Ebook25. All rights reserved.
</p>

<p>
<a href="mailto:${CONTACT_EMAIL}">
${CONTACT_EMAIL}
</a>
</p>

</footer>

</body>

</html>`;

    fs.writeFileSync(
        path.join(PUBLIC_DIR, "index.html"),
        html,
        "utf8"
    );

    console.log("Generated homepage");

}

// ======================================================
// COLLECTION INDEX PAGES
// ======================================================

function generateCollectionIndex(type) {

    const items = fs.readdirSync(
        path.join(CONTENT_DIR, type)
    ).filter(file => file.endsWith(".md"));

    const links = items.map(file => {

        const slug = path.basename(file, ".md");

        const parsed = readMarkdown(
            path.join(CONTENT_DIR, type, file)
        );

        const title = parsed.data.application ||
            parsed.data.title ||
            slug;

        return `
<li>
<a href="/${type}/${escapeHTML(slug)}.html">
${escapeHTML(title)}
</a>
</li>
`;

    }).join("");

    const title = type === "privacy"
        ? "Privacy Policies"
        : "Terms of Service";

    const content = `
<h1>${title}</h1>
<ul>
${links}
</ul>
`;

    const html = createLayout({

        title,

        description: `${title} - Ebook25`,

        application: SITE_NAME,

        updated: formatDate(new Date()),

        content,

        canonical: `${SITE_URL}/${type}/`

    });

    fs.writeFileSync(
        path.join(PUBLIC_DIR, type, "index.html"),
        html,
        "utf8"
    );

}

// ======================================================
// SITEMAP
// ======================================================

function generateSitemap() {

    const urls = [

        SITE_URL + "/",

        SITE_URL + "/privacy/",

        SITE_URL + "/terms/",

        ...GENERATED_PAGES

    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>

<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

${urls.map(url => `
<url>
<loc>${escapeHTML(url)}</loc>
</url>
`).join("")}

</urlset>`;

    fs.writeFileSync(
        path.join(PUBLIC_DIR, "sitemap.xml"),
        xml,
        "utf8"
    );

}

// ======================================================
// ROBOTS
// ======================================================

function generateRobots() {

    const content = `
User-agent: *
Allow: /

Disallow: /admin/

Sitemap: ${SITE_URL}/sitemap.xml
`;

    fs.writeFileSync(
        path.join(PUBLIC_DIR, "robots.txt"),
        content.trim(),
        "utf8"
    );

}

// ======================================================
// MAIN
// ======================================================

function build() {

    console.log("");
    console.log("=================================");
    console.log(" Ebook25 Website Builder 2.0");
    console.log("=================================");
    console.log("");

    ensureDirectory(PUBLIC_DIR);

    ensureDirectory(
        path.join(PUBLIC_DIR, "privacy")
    );

    ensureDirectory(
        path.join(PUBLIC_DIR, "terms")
    );

    processCollection("privacy");

    processCollection("terms");

    generateHomepage();

    generateCollectionIndex("privacy");

    generateCollectionIndex("terms");

    generateSitemap();

    generateRobots();

    console.log("");

    console.log("Applications:", applications.length);

    console.log("Generated pages:", GENERATED_PAGES.length);

    console.log("");

    console.log("BUILD SUCCESSFUL!");

}

try {

    build();

} catch (error) {

    console.error("BUILD FAILED!");

    console.error(error);

    process.exit(1);

}