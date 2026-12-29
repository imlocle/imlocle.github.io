import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  alfredEndpoint,
  canonicalPages,
  experience,
  legacyDestination,
  legacyPaths,
  LINKEDIN_LINK,
  projects,
  referralUrl,
  SITE_URL,
  stories,
} from "../dist-ssr/entry-server.js";

const read = path =>
  readFile(new URL("../dist" + path, import.meta.url), "utf8");

function outboundUrls(html) {
  return [...html.matchAll(/<a\b[^>]*?\bhref="(https?:\/\/[^"]+)"/g)].map(
    ([, href]) => new URL(href.replaceAll("&amp;", "&"))
  );
}

function assertReferral(url, content) {
  assert.equal(url.searchParams.get("utm_source"), "imlocle.com");
  assert.equal(url.searchParams.get("utm_medium"), "referral");
  assert.equal(url.searchParams.get("utm_campaign"), "portfolio");
  assert.equal(url.searchParams.get("utm_content"), content);
}

test("the static site has exactly fourteen canonical pages", async () => {
  assert.equal(canonicalPages.length, 14);
  for (const { path } of canonicalPages) {
    const html = await read(path + "index.html");
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path);
    assert.ok(
      html.includes(`<link rel="canonical" href="${SITE_URL + path}">`)
    );
    assert.ok(html.includes('<meta property="og:image"'));
  }
  const sitemap = await read("/sitemap.xml");
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, 14);
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url),
    canonicalPages.map(({ path }) => SITE_URL + path)
  );
  assert.match(await read("/404.html"), /Page not found/);
});

test("employers and projects are separate, with a return link for each story", async () => {
  assert.equal(experience.length, 7);
  assert.equal(projects.length, 12);
  assert.equal(stories.length, 7);
  assert.equal(
    new Set([...experience, ...projects].map(record => record.id)).size,
    19
  );
  const professional = await read("/experience/index.html");
  const personal = await read("/projects/index.html");
  for (const record of experience) {
    assert.ok(professional.includes(`id="${record.id}"`));
    assert.ok(!personal.includes(`id="${record.id}"`));
  }
  for (const record of projects) {
    assert.equal(personal.split(`id="${record.id}"`).length - 1, 1, record.id);
    assert.ok(!professional.includes(`id="${record.id}"`));
  }
  for (const story of stories) {
    const html = await read(story.parentPath + story.id + "/index.html");
    assert.ok(html.includes(`href="${story.returnPath}"`));
    assert.ok(html.includes('aria-label="Breadcrumb"'));
  }
  assert.match(
    personal,
    /id="maccleaner"[^>]*><a[^>]*href="\/projects\/maccleaner\/"/
  );
  for (const suffix of ["client", "backend"]) {
    const repository = outboundUrls(personal).find(
      url =>
        url.origin === "https://github.com" &&
        url.pathname === `/imlocle/self-growth-${suffix}`
    );
    assert.ok(repository);
    assertReferral(repository, "projects_sources");
  }
});

test("legacy links migrate known paths and preserve queries and unrelated anchors", async () => {
  for (const [old, destination] of Object.entries(legacyPaths)) {
    for (const variant of [old, old.slice(0, -1)]) {
      assert.equal(
        legacyDestination(variant, "?from=link", "#example"),
        destination + "?from=link#example"
      );
      assert.equal(
        legacyDestination("/", "?from=link", "#" + variant + "?id=2#main"),
        destination + "?from=link&id=2#main"
      );
    }
    assert.match(await read(old + "index.html"), /This story has moved/);
  }
  assert.equal(legacyDestination("/", "", "#/work"), "/work/");
  assert.equal(legacyDestination("/", "", "#about"), "/about/");
  assert.equal(
    legacyDestination("/", "", "#/work/client#neptune"),
    "/experience/neptune/"
  );
  assert.equal(
    legacyDestination("/", "?chat=true", ""),
    "/projects/alfred/?chat=true#ask-alfred"
  );
  assert.equal(legacyDestination("/projects/", "", "#maccleaner"), undefined);
  assert.equal(legacyDestination("/", "", "#unknown"), undefined);
  assert.equal(legacyDestination("/unknown/", "", "#/work"), undefined);
  assert.equal(legacyDestination("/", "", "#//about"), undefined);
});

test("Alfred URLs use the local API Gateway route once", () => {
  assert.equal(
    alfredEndpoint("https://example.test/"),
    "https://example.test/v1/ask"
  );
  assert.equal(
    alfredEndpoint("https://example.test/v1/"),
    "https://example.test/v1/ask"
  );
  assert.equal(
    alfredEndpoint("https://example.test/v1/ask"),
    "https://example.test/v1/ask"
  );
});

test("Writing prerenders every saved post and serves available artwork locally", async () => {
  const posts = JSON.parse(
    await readFile(new URL("../src/data/medium-posts.json", import.meta.url))
  );
  const html = await read("/writing/index.html");
  const cards = [
    ...html.matchAll(
      /class="article-card" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g
    ),
  ];
  assert.ok(posts.length > 0, "the saved feed must contain posts");
  assert.equal(cards.length, posts.length);
  const featuredIds = JSON.parse(
    await readFile(new URL("../src/data/medium-featured.json", import.meta.url))
  );
  const featured =
    html.match(
      /<section[^>]*aria-label="Featured articles"[^>]*>[\s\S]*?<\/section>/
    )?.[0] ?? "";
  const featuredArticles = outboundUrls(featured).map(url =>
    url.pathname.split("-").at(-1)
  );
  assert.deepEqual(featuredArticles, featuredIds);
  for (const post of posts) {
    const original = new URL(post.link);
    const matching = cards.filter(([, href]) => {
      const destination = new URL(href.replaceAll("&amp;", "&"));
      return (
        destination.origin === original.origin &&
        destination.pathname === original.pathname
      );
    });
    assert.equal(matching.length, 1, post.title);
    const [, href, card] = matching[0];
    const destination = new URL(href.replaceAll("&amp;", "&"));
    assertReferral(destination, "writing_articles");
    for (const key of new Set(original.searchParams.keys())) {
      assert.deepEqual(
        destination.searchParams.getAll(key),
        original.searchParams.getAll(key)
      );
    }
    assert.equal(destination.hash, original.hash);
    assert.equal(post.id, original.pathname.split("-").at(-1));
    assert.ok(
      card.includes(`dateTime="${new Date(post.pubDate).toISOString()}"`)
    );
    if (post.cover) {
      assert.match(post.cover, /^[\w-]+\.webp$/);
      assert.ok(card.includes(`src="/writing/${post.cover}"`));
      assert.match(card, /width="960" height="540"/);
      assert.match(card, /loading="(?:lazy|eager)"/);
      const file = await readFile(
        new URL(`../dist/writing/${post.cover}`, import.meta.url)
      );
      assert.equal(file.toString("ascii", 8, 12), "WEBP");
    } else {
      assert.doesNotMatch(card, /<img\b/);
    }
  }
  assert.ok([...html.matchAll(/loading="eager"/g)].length <= 1);
  assert.doesNotMatch(html, /cdn-images-1\.medium\.com|miro\.medium\.com/);
  const medium = outboundUrls(html).find(
    url => url.origin === "https://medium.com" && url.pathname === "/@imlocle"
  );
  assert.ok(medium);
  assertReferral(medium, "writing_medium");
});

test("the production Contact page offers fallback links and excludes the local form preview", async () => {
  const html = await read("/contact/index.html");
  const links = outboundUrls(html);
  for (const content of ["contact_social", "site_footer"]) {
    const profile = links.find(
      url =>
        url.origin + url.pathname === LINKEDIN_LINK &&
        url.searchParams.get("utm_content") === content
    );
    assert.ok(profile);
    assertReferral(profile, content);
  }
  assert.ok(
    links.some(
      url => url.origin + url.pathname === "https://github.com/imlocle"
    )
  );
  assert.doesNotMatch(html, /Preview result|Loading the local form preview/);
  const files = await readdir(new URL("../dist/assets/", import.meta.url));
  assert.ok(!files.some(file => file.startsWith("LocalContactForm-")));
  for (const file of files.filter(file => file.endsWith(".js"))) {
    assert.doesNotMatch(
      await read("/assets/" + file),
      /Preview complete\. No message was sent|Loading the local form preview/
    );
  }
  for (const page of canonicalPages.filter(page => page.path !== "/contact/")) {
    assert.doesNotMatch(
      await read(page.path + "index.html"),
      /https:\/\/(?:\*\.)?hcaptcha\.com/
    );
  }
});

test("historical company coverage is prerendered separately on the two experience stories", async () => {
  const expected = {
    neptune: {
      publications: ["TechCrunch", "GV Wire", "SlashGear"],
      dates: ["2025-04-14", "2025-07-30", "2025-09-05"],
      companyProfile: "theneptuneapp",
    },
    envia: {
      publications: ["Portfolio.YVR", "Chuck Gamble", "Quiet and Strong"],
      dates: ["2025-10", "2025-09"],
      companyProfile: "enviatogether",
    },
  };

  for (const { id, parentPath } of stories) {
    const html = await read(parentPath + id + "/index.html");
    const coverage = html.match(
      /<section class="company-coverage"[^>]*>([\s\S]*?)<\/section>/
    );
    if (!Object.hasOwn(expected, id)) {
      assert.equal(coverage, null, id);
      continue;
    }

    const { publications, dates, companyProfile } = expected[id];
    assert.equal(parentPath, "/experience/");
    assert.ok(coverage, id);
    assert.match(
      coverage[1],
      /<h2 id="company-coverage">Company coverage<\/h2>/
    );
    assert.ok(coverage.index < html.indexOf('<nav class="story-links"'));
    assert.equal(
      [...coverage[1].matchAll(/<h3><a href="https:\/\//g)].length,
      3
    );
    const links = outboundUrls(coverage[1]);
    assert.equal(links.length, 4);
    assert.ok(
      links.some(
        url =>
          url.origin + url.pathname ===
          `https://www.linkedin.com/company/${companyProfile}`
      )
    );
    for (const link of links) assertReferral(link, `experience_${id}_coverage`);
    for (const publication of publications) {
      assert.ok(coverage[1].includes(`<span>${publication}</span>`));
    }
    assert.deepEqual(
      [...coverage[1].matchAll(/<time dateTime="([^"]+)"/g)].map(
        match => match[1]
      ),
      dates
    );
    assert.doesNotMatch(
      html,
      /href="https:\/\/(?:www\.)?(?:theneptuneapp|enviatogether)\.com/
    );
    if (id === "neptune") {
      assert.match(
        html,
        /more than 12,000 users over its lifetime according to my records/
      );
      assert.match(coverage[1], /company-reported waitlist figures/);
    }
  }
});

test("Contact and Writing use the shared top-level page hero", async () => {
  for (const [path, title, label] of [
    ["/contact/", "Send me a note", "Contact"],
    ["/writing/", "Writing", "Essays on Medium"],
  ]) {
    const html = await read(path + "index.html");
    const hero = html.match(
      /<main\b[^>]*><header class="page-title gentle-entrance">([\s\S]*?)<\/header>/
    );
    assert.ok(hero, path);
    assert.ok(hero[1].includes(`<p class="eyebrow">${label}</p>`));
    assert.ok(
      hero[1].includes(
        `<h1>${title}<span class="period" aria-hidden="true">.</span></h1>`
      )
    );
    assert.match(hero[1], /<p class="lede">/);
  }
});

test("referral URLs append only missing defaults and preserve the encoded query and fragment", () => {
  const original =
    "https://publisher.example/articles?topic=short%20videos&topic=tech&ref=archive#chapter%201";
  const attributed = referralUrl(original, "writing_articles");
  assert.equal(
    attributed,
    original.replace(
      "#",
      "&utm_source=imlocle.com&utm_medium=referral&utm_campaign=portfolio&utm_content=writing_articles#"
    )
  );
  assertReferral(new URL(attributed), "writing_articles");
  assert.equal(referralUrl(attributed, "writing_articles"), attributed);

  const existing =
    "https://publisher.example/articles?utm_source=editor&utm_source=publisher&UTM_MEDIUM=email&utm_campaign=&other=1#chapter";
  const partial = referralUrl(existing, "writing_articles");
  assert.equal(
    partial,
    existing.replace("#", "&utm_content=writing_articles#")
  );
  assert.deepEqual(new URL(partial).searchParams.getAll("utm_source"), [
    "editor",
    "publisher",
  ]);
  assert.equal(new URL(partial).searchParams.has("utm_medium"), false);
});

test("referral attribution leaves opt-outs, malformed URLs and protected destinations untouched", () => {
  assert.equal(
    referralUrl("https://publisher.example/strict?name=one%20two#ref", false),
    "https://publisher.example/strict?name=one%20two#ref"
  );

  for (const url of [
    "",
    "https://[invalid",
    "https:///publisher.example",
    "not a url",
    "/projects/#filesling",
    "#references",
    "//imlocle.com/about/",
    "https://imlocle.com/experience/?from=nav",
    "https://www.imlocle.com/#about",
    "https://imlocle.github.io/",
    "http://localhost:5173/",
    "mailto:example@example.test",
    "tel:+15555550123",
    "https://api.web3forms.com/submit",
    "https://example.test/oauth2/authorize?client_id=123",
    "https://example.test/api/v1/ask",
    "https://example.test/download?X-Amz-Signature=mock-value&q=test%20data",
    "https://example.test/download?sig=mock-value",
    "https://example.test/report.pdf#page=15",
    "https://example.test/assets/image.webp",
  ]) {
    assert.equal(referralUrl(url, "projects_sources"), url);
  }
});

test("prerendered referral links identify the originating section without changing internal links or direct assets", async () => {
  for (const [path, destination, content] of [
    ["/experience/", "https://aethrasystems.com/", "experience_company"],
    ["/consulting/", "https://aethrasystems.com/", "consulting"],
    [
      "/projects/filesling/",
      "https://github.com/imlocle/filesling",
      "project_story_sources",
    ],
    ["/about/", "https://vimeo.com/24475736", "about_related_reading"],
  ]) {
    const links = outboundUrls(await read(path + "index.html"));
    const link = links.find(url => url.origin + url.pathname === destination);
    assert.ok(link, path);
    assertReferral(link, content);
  }

  const about = await read("/about/index.html");
  assert.match(about, /href="\/experience\/"/);
  const report = outboundUrls(about).find(url => url.pathname.endsWith(".pdf"));
  assert.ok(report);
  assert.equal(report.search, "");
  assert.equal(report.hash, "#page=15");
  const personal = await read("/projects/index.html");
  assert.match(personal, /id="apex"/);
  assert.doesNotMatch(personal, /gt7-telemetry/i);
  assert.doesNotMatch(personal, /href="(?:\/|#)[^"]*[?&]utm_/);
});

test("external links open safely in a new tab and internal links stay in the current tab", async () => {
  const paths = [
    ...canonicalPages.map(({ path }) => path + "index.html"),
    ...Object.keys(legacyPaths).map(path => path + "index.html"),
    "/work/index.html",
    "/404.html",
  ];
  for (const path of paths) {
    const html = await read(path);
    for (const [anchor, href] of html.matchAll(
      /<a\b[^>]*?\bhref="([^"]+)"[^>]*>/g
    )) {
      const destination = new URL(href, SITE_URL);
      const webLink = ["http:", "https:"].includes(destination.protocol);
      const portfolioHosts = [
        "imlocle.com",
        "www.imlocle.com",
        "imlocle.github.io",
      ];
      if (webLink && !portfolioHosts.includes(destination.hostname)) {
        assert.match(anchor, /target="_blank"/, `${path} ${anchor}`);
        assert.match(anchor, /rel="(?:[^"]* )?noopener(?: [^"]*)?"/, path);
      } else {
        assert.doesNotMatch(anchor, /target="_blank"/, `${path} ${anchor}`);
      }
    }
  }
});

test("the mobile navigation prerenders an icon-only trigger and a closed drawer", async () => {
  const html = await read("/index.html");
  const trigger = html.match(
    /<button class="menu-button"[^>]*>(.*?)<\/button>/
  );
  assert.ok(trigger);
  assert.match(trigger[0], /aria-label="Open navigation menu"/);
  assert.match(trigger[0], /aria-expanded="false"/);
  assert.match(
    trigger[1],
    /^<span class="menu-icon" aria-hidden="true">(?:<span><\/span>){3}<\/span>$/
  );
  const drawer = html.match(
    /<dialog id="mobile-navigation"[^>]*>.*?<\/dialog>/
  );
  assert.ok(drawer);
  assert.doesNotMatch(drawer[0], /^<dialog\b[^>]*\sopen(?=[\s=>])/);
  assert.match(drawer[0], /aria-label="Close navigation menu"/);
  assert.match(drawer[0], /href="\/projects\/"/);
});

const caseStudyRoutes = [
  {
    id: "ai-server",
    slug: "ai-server",
    scenarios: { "server-workflows": 4, "workload-queue": 2 },
    related: "alfred",
  },
  {
    id: "alfred",
    slug: "alfred-ai-assistant",
    scenarios: { "alfred-flow": 3 },
    related: "ai-server",
  },
  {
    id: "maccleaner",
    slug: "mac-cleaner",
    scenarios: { "cleanup-flow": 3 },
    related: "filesling",
  },
];

test("the home and project index feature the same four stories in order", async () => {
  const paths = ["ai-server", "alfred", "filesling", "maccleaner"].map(
    id => `/projects/${id}/`
  );
  for (const page of ["/index.html", "/projects/index.html"]) {
    const html = await read(page);
    const links = [...html.matchAll(/<a class="project-tile" href="([^"]+)"/g)];
    assert.deepEqual(
      links.map(([, href]) => href),
      paths
    );
  }
  const fileSling = await read("/projects/filesling/index.html");
  assert.match(fileSling, /Retry the failed item/);
  assert.ok(
    outboundUrls(fileSling).some(url => url.pathname === "/imlocle/filesling")
  );
  assert.equal(
    legacyPaths["/work/case-study/filesling/"],
    "/projects/filesling/"
  );
  assert.equal(legacyPaths["/work/technical/alfred/"], "/projects/alfred/");
});

test("case studies prerender their walkthroughs, source attribution and social cards", async () => {
  const index = await read("/projects/index.html");
  const titles = new Set();
  const descriptions = new Set();
  for (const { id, slug, scenarios, related } of caseStudyRoutes) {
    const path = `/projects/${id}/`;
    const html = await read(path + "index.html");
    const story = stories.find(story => story.id === id);
    assert.ok(story, id);
    assert.ok(
      html.includes(
        renderToStaticMarkup(createElement("h1", null, story.title))
      ),
      id
    );
    for (const section of story.sections) {
      assert.ok(
        html.includes(
          renderToStaticMarkup(createElement("h2", null, section.title))
        ),
        section.title
      );
    }
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(
      html.match(/<meta name="description" content="([^"]+)">/)[1]
    );
    assert.match(html, /<meta property="og:type" content="article">/);
    assert.ok(
      html.includes(
        `<meta property="og:image" content="${SITE_URL + path}social-preview.png">`
      )
    );
    const image = await readFile(
      new URL("../dist" + path + "social-preview.png", import.meta.url)
    );
    assert.equal(image.toString("ascii", 12, 16), "IHDR");
    assert.equal(image.readUInt32BE(16), 1200);
    assert.equal(image.readUInt32BE(20), 630);
    assert.ok(image.length < 200_000);
    assert.ok(html.includes(`href="/projects/${related}/"`));
    for (const [page, attribution] of [
      [index, "projects_sources"],
      [html, "project_story_sources"],
    ]) {
      const link = outboundUrls(page).find(
        url =>
          url.origin === "https://github.com" &&
          url.pathname === `/imlocle/${slug}` &&
          !url.hash
      );
      assert.ok(link, id);
      assertReferral(link, attribution);
    }
    for (const [name, count] of Object.entries(scenarios)) {
      const group = [
        ...html.matchAll(
          new RegExp(
            `<label><input[^>]*type="radio"[^>]*name="${name}"[^>]*><span>[^<]+</span></label>`,
            "g"
          )
        ),
      ];
      assert.equal(group.length, count, name);
      assert.equal(
        group.filter(([control]) => control.includes('checked=""')).length,
        1
      );
      for (let choice = 1; choice <= count; choice++) {
        const descriptionId = `${name}-steps-${choice}`;
        assert.ok(html.includes(`aria-describedby="${descriptionId}"`));
        assert.ok(html.includes(`id="${descriptionId}"><h3>`));
      }
    }
    assert.doesNotMatch(
      html.split("<main")[1].split("</main>")[0],
      /<form\b|name="(?:prompt|message|audio|url)"/i
    );
  }
  assert.equal(titles.size, caseStudyRoutes.length);
  assert.equal(descriptions.size, caseStudyRoutes.length);
});

test("case study markup and vectors exclude sensitive identifiers and external embeds", async () => {
  const sensitive =
    /(?:\b(?:10|127)\.\d+\.\d+\.\d+|\b192\.168\.\d+\.\d+|\b172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|\/(?:Users|home)\/[^\s<"]+|arn:aws[^\s<"]*:\d{12}:|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\bBearer [A-Za-z0-9_.-]{12,}|\b[A-Z_]*(?:SECRET|API_KEY|TOKEN)\s*=|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i;
  const pages = caseStudyRoutes.map(({ id }) => `/projects/${id}/index.html`);
  const assets = [
    "/projects/marks/ai-server.svg",
    "/projects/ai-server/hardware.svg",
    "/projects/maccleaner/application-preview.svg",
  ];
  for (const path of [...pages, ...assets]) {
    const content = await read(path);
    assert.doesNotMatch(content, sensitive, path);
    assert.doesNotMatch(
      content,
      /<(?:iframe|object|embed)\b|(?:src|xlink:href)="https?:\/\//i,
      path
    );
  }
});
