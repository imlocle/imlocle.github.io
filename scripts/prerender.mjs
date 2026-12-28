import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  alfredConfig,
  alfredEnabled,
  canonicalPages,
  contactCaptchaEnabled,
  GITHUB_LINK,
  LINKEDIN_LINK,
  notFound,
  legacyPaths,
  render,
  SITE_NAME,
  SITE_URL,
  THEME_COLOR,
  workDirectory,
} from "../dist-ssr/entry-server.js";

if (alfredEnabled && !alfredConfig)
  throw new Error(
    "Enabled Alfred requires a valid HTTPS API URL and production Turnstile site key."
  );

const output = "dist";
const template = await readFile(join(output, "index.html"), "utf8");
const socialImage = SITE_URL + "/brand/loc-le-social.png";

function escapeHtml(value) {
  return value.replace(
    /[&<>"']/g,
    character =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]
  );
}

function metadata(page, indexable) {
  const title = escapeHtml(
    page.path === "/"
      ? "Loc Le | Software Engineer"
      : page.title + " | " + SITE_NAME
  );
  const description = escapeHtml(page.description);
  const url = escapeHtml(SITE_URL + page.path);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": page.schemaType ?? "WebPage",
    name: page.title,
    url: SITE_URL + page.path,
    description: page.description,
  };
  const author = {
    "@type": "Person",
    name: SITE_NAME,
    url: SITE_URL,
    sameAs: [GITHUB_LINK, LINKEDIN_LINK],
  };
  if (page.schemaType === "ProfilePage") structuredData.mainEntity = author;
  if (page.schemaType === "Article") structuredData.author = author;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta name="author" content="${SITE_NAME}">`,
    `<meta name="theme-color" content="${THEME_COLOR}">`,
    `<meta name="robots" content="${indexable ? "index, follow" : "noindex, follow"}">`,
    ...(page.path === notFound.path
      ? []
      : [
          `<link rel="canonical" href="${url}">`,
          `<meta property="og:url" content="${url}">`,
        ]),
    `<meta property="og:type" content="${page.schemaType === "Article" ? "article" : "website"}">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${page.social ? escapeHtml(SITE_URL + page.social.image) : socialImage}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escapeHtml(page.social?.alt ?? "Loc Le wordmark")}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...(indexable
      ? [
          `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`,
        ]
      : []),
  ].join("\n    ");
}

function html(page, markup, indexable, hydrationPath) {
  const root = hydrationPath
    ? `<div id="root" data-path="${hydrationPath}">`
    : '<div id="root">';
  // Only the enabled Alfred story can load the third-party widget and API.
  let pageTemplate =
    page.path === "/projects/alfred/" && indexable && alfredConfig
      ? template
          .replace(
            "script-src 'self';",
            "script-src 'self' https://challenges.cloudflare.com;"
          )
          .replace(
            "frame-src 'none'",
            "frame-src https://challenges.cloudflare.com"
          )
          .replace(
            "connect-src 'self' https://api.web3forms.com;",
            `connect-src 'self' https://api.web3forms.com ${alfredConfig.origin};`
          )
      : template;

  if (page.path === "/contact/" && indexable && contactCaptchaEnabled) {
    const captchaSources = "https://hcaptcha.com https://*.hcaptcha.com";
    pageTemplate = pageTemplate
      .replace("script-src 'self';", `script-src 'self' ${captchaSources};`)
      .replace("style-src 'self';", `style-src 'self' ${captchaSources};`)
      .replace(
        "connect-src 'self' https://api.web3forms.com;",
        `connect-src 'self' https://api.web3forms.com ${captchaSources};`
      )
      .replace("frame-src 'none'", `frame-src ${captchaSources}`);
  }

  return pageTemplate
    .replace("<!--page-metadata-->", () => metadata(page, indexable))
    .replace("<title>Loc Le</title>", "")
    .replace('<div id="root"></div>', () => root + markup + "</div>");
}

async function writePage(path, content) {
  const file = join(output, path, path.endsWith("/") ? "index.html" : "");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

for (const page of [...canonicalPages, workDirectory, notFound]) {
  await writePage(
    page.path,
    html(
      page,
      await render(page.path),
      canonicalPages.includes(page),
      page.path
    )
  );
}

for (const [old, destination] of Object.entries(legacyPaths)) {
  const page = canonicalPages.find(item => item.path === destination);
  const markup = `<main class="site"><header class="page-title"><h1>${escapeHtml(page.title)}</h1></header><p>This story has moved.</p><a class="action" href="${destination}">Read the story</a></main>`;
  await writePage(old, html(page, markup, false));
}

const urls = canonicalPages
  .map(page => `  <url><loc>${escapeHtml(SITE_URL + page.path)}</loc></url>`)
  .join("\n");
await writeFile(
  join(output, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);
await writeFile(
  join(output, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
);
