import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  alfredEndpoint,
  canonicalPages,
  experience,
  legacyDestination,
  legacyPaths,
  LINKEDIN_LINK,
  projects,
  SITE_URL,
  stories,
} from "../dist-ssr/entry-server.js";

const read = path =>
  readFile(new URL("../dist" + path, import.meta.url), "utf8");

test("the static site has exactly twelve canonical pages", async () => {
  assert.equal(canonicalPages.length, 12);
  for (const { path } of canonicalPages) {
    const html = await read(path + "index.html");
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path);
    assert.ok(
      html.includes(`<link rel="canonical" href="${SITE_URL + path}">`)
    );
    assert.ok(html.includes('<meta property="og:image"'));
  }
  const sitemap = await read("/sitemap.xml");
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, 12);
  assert.doesNotMatch(sitemap, /\/work\//);
  assert.match(await read("/404.html"), /Page not found/);
});

test("employers and projects are separate, with a return link for each story", async () => {
  assert.equal(experience.length, 7);
  assert.equal(projects.length, 12);
  assert.equal(stories.length, 5);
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
    assert.ok(personal.includes(`id="${record.id}"`));
    assert.ok(!professional.includes(`id="${record.id}"`));
  }
  for (const story of stories) {
    const html = await read(story.parentPath + story.id + "/index.html");
    assert.ok(html.includes(`href="${story.returnPath}"`));
    assert.ok(html.includes('aria-label="Breadcrumb"'));
  }
  assert.match(personal, /<li id="maccleaner"[^>]*><details/);
  assert.match(
    personal,
    /href="https:\/\/github.com\/imlocle\/self-growth-client"/
  );
  assert.match(
    personal,
    /href="https:\/\/github.com\/imlocle\/self-growth-backend"/
  );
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

test("Writing prerenders all seven original posts and serves their artwork locally", async () => {
  const posts = JSON.parse(
    await readFile(new URL("../src/data/medium-posts.json", import.meta.url))
  );
  const html = await read("/writing/index.html");
  const cards = [
    ...html.matchAll(
      /class="article-card" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g
    ),
  ];
  assert.equal(cards.length, 7);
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
    assert.equal(destination.href, original.href);
    for (const key of new Set(original.searchParams.keys())) {
      assert.deepEqual(
        destination.searchParams.getAll(key),
        original.searchParams.getAll(key)
      );
    }
    assert.equal(destination.hash, original.hash);
    assert.ok(
      card.includes(`dateTime="${new Date(post.pubDate).toISOString()}"`)
    );
    const imageId = post.image
      .split("*")
      .at(-1)
      .replace(/\.png$/, "");
    assert.ok(card.includes(`src="/writing/${imageId}.webp"`));
    assert.match(card, /width="960" height="540"/);
    const file = await readFile(
      new URL(`../dist/writing/${imageId}.webp`, import.meta.url)
    );
    assert.equal(file.toString("ascii", 8, 12), "WEBP");
  }
  assert.equal([...html.matchAll(/loading="lazy"/g)].length, 6);
  assert.doesNotMatch(html, /cdn-images-1\.medium\.com/);
  assert.match(html, /href="https:\/\/medium\.com\/@imlocle"/);
});

test("the production Contact page offers fallback links and excludes the local form preview", async () => {
  const html = await read("/contact/index.html");
  assert.ok(html.includes(`href="${LINKEDIN_LINK}"`));
  assert.match(html, /href="https:\/\/github\.com\/imlocle"/);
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
    assert.ok(
      coverage[1].includes(
        `href="https://www.linkedin.com/company/${companyProfile}"`
      )
    );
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
