import { transformWithEsbuild } from "vite";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

import {
  alfredError,
  askAlfred,
  getAlfredConfig,
  questionSize,
} from "../dist-ssr/entry-server.js";

const fakeSiteKey = "synthetic_site_key_001";
const root = new URL("../dist/", import.meta.url);

test("the ordinary static build has chat off with links to the rest of the site", async () => {
  const story = await readFile(
    new URL("projects/alfred/index.html", root),
    "utf8"
  );
  const contact = await readFile(new URL("contact/index.html", root), "utf8");
  assert.match(
    story,
    /The live demo is paused\. You can still read how I built Alfred\./
  );
  for (const path of ["/experience/", "/projects/", "/contact/"]) {
    assert.ok(story.includes(`href="${path}"`));
  }
  assert.doesNotMatch(
    story + contact,
    /challenges\.cloudflare\.com|Open the demo|PRIVATE_SYNTHETIC/
  );
});

test("enablement requires exact true, HTTPS and a public site key", () => {
  for (const value of [undefined, "", "false", "TRUE", " true "]) {
    assert.equal(
      getAlfredConfig(value, "https://mock.example", fakeSiteKey),
      null
    );
  }
  for (const endpoint of [
    undefined,
    "http://mock.example",
    "https://u:p@mock.example",
    "https://mock.example?x=y",
    "javascript:alert(1)",
  ]) {
    assert.equal(getAlfredConfig("true", endpoint, fakeSiteKey), null);
  }
  assert.equal(
    getAlfredConfig("true", "https://mock.example", undefined),
    null
  );
  for (const base of [
    "https://mock.example",
    "https://mock.example/v1/",
    "https://mock.example/v1/ask",
  ]) {
    assert.deepEqual(getAlfredConfig("true", base, fakeSiteKey), {
      endpoint: "https://mock.example/v1/ask",
      siteKey: fakeSiteKey,
      origin: "https://mock.example",
    });
  }
  assert.equal(questionSize("🙂".repeat(500)), 500);
  assert.equal(questionSize("🙂".repeat(501)), 501);
});

test("visitor, shared, disabled and generic failures have distinct descriptions", () => {
  const at = (status, code, retryAfter) =>
    alfredError(
      status,
      { error: { code, retryAfter, message: "PRIVATE_SYNTHETIC_MARKER" } },
      null
    );
  assert.match(at(403, "VERIFICATION_FAILED"), /fresh check/);
  assert.match(at(429, "VISITOR_MINUTE_LIMIT", 23), /short-term.*23 seconds/);
  assert.match(at(429, "VISITOR_DAY_LIMIT", 7200), /daily visitor/);
  assert.match(at(429, "GLOBAL_HOUR_LIMIT", 120), /shared hourly/);
  assert.match(
    at(429, "GLOBAL_DAY_LIMIT", 86400),
    /Alfred has reached his daily question limit\./
  );
  assert.match(at(429, "GLOBAL_MONTH_LIMIT", 170000), /monthly.*2 days/);
  assert.doesNotMatch(at(429, "GLOBAL_MONTH_LIMIT", 170000), /tomorrow/);
  assert.match(alfredError(429, null, "55"), /too many requests.*55 seconds/);
  assert.match(at(503, "DISABLED"), /demo is paused/);
  assert.match(at(503, "OTHER"), /unavailable/);
  assert.doesNotMatch(at(503, "OTHER"), /PRIVATE_SYNTHETIC/);
});

test("Alfred sends only the two agreed request fields with no redirects", async t => {
  const signal = new AbortController().signal;
  const fake = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ reply: "<b>Plain text</b>" })
  );
  assert.equal(
    await askAlfred(
      "https://mock.example/v1/ask",
      "Question",
      "synthetic-widget-token",
      signal
    ),
    "<b>Plain text</b>"
  );
  const [endpoint, request] = fake.mock.calls[0].arguments;
  assert.equal(endpoint, "https://mock.example/v1/ask");
  assert.deepEqual(JSON.parse(request.body), {
    question: "Question",
    turnstileToken: "synthetic-widget-token",
  });
  assert.equal(request.credentials, "omit");
  assert.equal(request.redirect, "error");
  assert.equal(request.signal, signal);
  fake.mock.mockImplementation(
    async () => new Response("<html>failed</html>", { status: 429 })
  );
  await assert.rejects(
    askAlfred(endpoint, "Question", "new", signal),
    /too many requests/
  );
  fake.mock.mockImplementation(async () => Response.json({ reply: 42 }));
  await assert.rejects(
    askAlfred(endpoint, "Question", "new", signal),
    /unavailable/
  );
});

test("production omits local mock code even when built with the local flag", async () => {
  const assets = new URL("assets/", root);
  for (const name of await readdir(assets)) {
    if (!name.endsWith(".js")) continue;
    const content = await readFile(new URL(name, assets), "utf8");
    assert.doesNotMatch(
      name + content,
      /LocalAlfred|Simulated scenario|Replies stay in this browser/
    );
  }
});

test("the local mock returns deterministic public replies and controlled scenarios", async () => {
  const source = new URL("../src/utils/localAlfred.ts", import.meta.url);
  const { code } = await transformWithEsbuild(
    await readFile(source, "utf8"),
    source.pathname,
    { format: "esm" }
  );
  const module = await import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
  assert.match(
    module.localOutcome("What is FileSling?", "reply").reply,
    /Raspberry Pi/
  );
  assert.deepEqual(module.localOutcome("question", "visitor").error, [
    429,
    "VISITOR_MINUTE_LIMIT",
    20,
  ]);
  assert.deepEqual(module.localOutcome("question", "global").error, [
    429,
    "GLOBAL_DAY_LIMIT",
    7200,
  ]);
  assert.equal(module.localOutcome("question", "verification").error[0], 403);
  assert.equal(module.localOutcome("question", "unavailable").error[0], 503);
  assert.ok(module.localOutcome("question", "slow").delay < 3500);
  assert.ok(module.localOutcome("question", "timeout").delay > 3500);
});
