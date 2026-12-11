// Build step (runs after `vite build`): writes one static HTML file per
// indexable route with the right <title>, meta tags, canonical URL, JSON-LD and
// readable content inside #root, plus sitemap.xml and robots.txt.
// React replaces the #root content as soon as the app starts, so visitors see
// the normal app; crawlers and link previews get real HTML per page.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getSeo, indexablePaths, OG_IMAGE, SITE_NAME, SITE_URL } from "../src/seo/routes.js";
import { TOOL_CATALOG } from "../src/seo/catalog.js";
import { ALL_FAQS } from "../src/seo/faq.js";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

function headFor(seo) {
  const robots = seo.noindex ? "noindex, follow" : "index, follow, max-image-preview:large";
  return [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${esc(seo.canonical)}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${esc(seo.canonical)}" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    ...(seo.jsonLd ?? []).map(jsonLd),
  ].join("\n    ");
}

const nav = `<nav><a href="/">Home</a> · <a href="/laser-image-preparation">Laser Image Preparation</a> · <a href="/toolset">Toolset</a> · <a href="/tutorial">Tutorial</a> · <a href="/pricing">Pricing</a> · <a href="/faq">FAQ</a> · <a href="/contact">Contact</a></nav>`;

function catalogHtml() {
  return TOOL_CATALOG.map(
    (c) =>
      `<section><h2>${esc(c.category)}</h2><p>${esc(c.desc)}</p><ul>${c.items
        .map((t) => `<li><a href="/toolset/${t.id}">${esc(t.name)}</a>: ${esc(t.desc)}</li>`)
        .join("")}</ul></section>`
  ).join("");
}

function bodyFor(path, seo) {
  const parts = [`<div style="max-width:960px;margin:0 auto;padding:24px;font:14px/1.6 system-ui,sans-serif;color:#9fb3c8">`, nav, `<main><h1>${esc(seo.h1 ?? seo.title)}</h1>`];
  if (seo.intro) parts.push(`<p>${esc(seo.intro)}</p>`);
  if (seo.bestFor) parts.push(`<p><strong>Best for:</strong> ${esc(seo.bestFor)}.</p>`);
  if (path.startsWith("/toolset/"))
    parts.push(
      `<p>Free online tool in the ${esc(seo.category)} category. Upload a JPG, PNG, WebP, BMP or SVG image, adjust the settings with a live preview and download a PNG with embedded DPI${
        seo.category.includes("SVG") || seo.category.includes("Vector") ? " or an SVG file" : ""
      } for LightBurn, LaserGRBL, xTool Creative Space or Glowforge.</p>`
    );
  if (seo.faq)
    parts.push(`<section>${ALL_FAQS.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join("")}</section>`);
  if (path === "/toolset" || path === "/") parts.push(catalogHtml());
  if (seo.links?.length)
    parts.push(`<ul>${seo.links.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join("")}</ul>`);
  parts.push(`</main></div>`);
  return parts.join("");
}

function render(path) {
  const seo = getSeo(path);
  let html = template;
  // drop the generic tags from index.html, then insert the route-specific ones
  html = html
    .replace(/<title>[\s\S]*?<\/title>\s*/, "")
    .replace(/<meta name="(description|robots|twitter:[a-z]+)"[^>]*>\s*/g, "")
    .replace(/<meta property="og:[a-z:]+"[^>]*>\s*/g, "")
    .replace(/<link rel="canonical"[^>]*>\s*/g, "");
  html = html.replace("</head>", `    ${headFor(seo)}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyFor(path, seo)}</div>`);
  return html;
}

const paths = indexablePaths();
for (const path of paths) {
  const file = path === "/" ? join(dist, "index.html") : join(dist, `${path}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(path));
}
// noindex pages still get correct titles
for (const path of ["/login", "/signup", "/dashboard", "/admin"]) {
  const file = join(dist, `${path}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(path));
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map((p) => {
    const s = getSeo(p);
    return `  <url><loc>${SITE_URL}${p === "/" ? "/" : p}</loc><lastmod>${today}</lastmod><changefreq>${s.changefreq ?? "monthly"}</changefreq><priority>${(s.priority ?? 0.5).toFixed(1)}</priority></url>`;
  })
  .join("\n")}
</urlset>
`;
writeFileSync(join(dist, "sitemap.xml"), sitemap);

writeFileSync(
  join(dist, "robots.txt"),
  `User-agent: *
Allow: /
Disallow: /admin
Disallow: /dashboard

Sitemap: ${SITE_URL}/sitemap.xml
`
);

console.log(`prerendered ${paths.length} pages + sitemap.xml`);
