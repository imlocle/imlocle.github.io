import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  alfredEndpoint,
  canonicalPages,
  experience,
  legacyDestination,
  legacyPaths,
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
