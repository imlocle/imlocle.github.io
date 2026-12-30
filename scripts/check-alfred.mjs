import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";
import { transformWithOxc } from "vite";

import {
  alfredAnswers,
  alfredConfig,
  alfredError,
  askAlfred,
  findReviewedAnswer,
  getAlfredConfig,
  questionSize,
} from "../dist-ssr/entry-server.js";

const fakeSiteKey = "synthetic_site_key_001";
const root = new URL("../dist/", import.meta.url);

test("the static build scopes Alfred to its project story and respects the switch", async () => {
  const story = await readFile(
    new URL("projects/alfred/index.html", root),
    "utf8"
  );
  const contact = await readFile(new URL("contact/index.html", root), "utf8");
  for (const page of ["index.html", "projects/index.html"]) {
    const html = await readFile(new URL(page, root), "utf8");
    const calloutLink = /href="\/projects\/alfred\/#ask-alfred"/;
    assert.match(html, calloutLink, page);
    assert.doesNotMatch(html, /challenges\.cloudflare\.com/);
  }
  assert.equal(alfredAnswers.length, 8);
  assert.equal(new Set(alfredAnswers.map(answer => answer.id)).size, 8);
  assert.equal((story.match(/<summary>/g) ?? []).length, 8);
  for (const { question, answer, links } of alfredAnswers) {
    assert.ok(story.includes(question.replaceAll("'", "&#x27;")));
    assert.ok(story.includes(answer.replaceAll("'", "&#x27;")));
    assert.doesNotMatch(answer, /—/);
    for (const { href, external } of links) {
      assert.ok(story.includes(`href="${href}"`));
      if (external) {
        assert.equal(new URL(href).protocol, "https:");
      } else {
        const [path, fragment] = href.split("#");
        const html = await readFile(
          new URL(path.slice(1) + "index.html", root),
          "utf8"
        );
        if (fragment) assert.ok(html.includes(`id="${fragment}"`), href);
      }
    }
  }
  assert.doesNotMatch(contact, /challenges\.cloudflare\.com|Open the demo/);
  assert.doesNotMatch(story + contact, /PRIVATE_SYNTHETIC/);
  if (alfredConfig) {
    assert.match(story, /Ask a custom question/);
    assert.match(
      story,
      /script-src 'self' https:\/\/challenges\.cloudflare\.com/
    );
    assert.match(story, /frame-src https:\/\/challenges\.cloudflare\.com/);
    assert.ok(
      story.includes(
        `connect-src 'self' https://api.web3forms.com ${alfredConfig.origin};`
      )
    );
  } else {
    assert.ok(
      story.includes(
        "Explore Loc&#x27;s engineering experience, technical background and personal projects through a selection of frequently asked questions."
      )
    );
    assert.doesNotMatch(
      story,
      /paused|under maintenance|AI responses are .*unavailable|class="meta">Portfolio answer/i
    );
    for (const path of ["/experience/", "/projects/", "/contact/"]) {
      assert.ok(story.includes(`href="${path}"`));
    }
    assert.doesNotMatch(
      story,
      /challenges\.cloudflare\.com|Ask a custom question|Simulated scenario/
    );
  }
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
    "https://mock.example/#ask",
    "https://mock.example/v1/v1",
    "https://mock.example/v1/ask/v1/ask",
    "https://mock.example/v2",
    "javascript:alert(1)",
  ]) {
    assert.equal(getAlfredConfig("true", endpoint, fakeSiteKey), null);
  }
  assert.equal(
    getAlfredConfig("true", "https://mock.example", undefined),
    null
  );
  for (const dummyKey of [
    "1x00000000000000000000AA",
    "3x00000000000000000000FF",
  ]) {
    assert.equal(
      getAlfredConfig("true", "https://mock.example", dummyKey),
      null
    );
  }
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

test("reviewed lookup tolerates formatting, not different wording", () => {
  for (const answer of alfredAnswers) {
    assert.equal(findReviewedAnswer(answer.question), answer);
    assert.equal(
      findReviewedAnswer(
        "  " +
          answer.question
            .toUpperCase()
            .replaceAll(" ", " \t ")
            .replace(/\?$/, "") +
          "\n"
      ),
      answer
    );
  }
  for (const question of [
    "What did Loc build at Neptune and why?",
    "What did Loc build at Neptune??",
    "Did Loc work at Neptune?",
    "Neptune",
    " ",
  ])
    assert.equal(findReviewedAnswer(question), undefined);
});

test("only the documented 403 verification code asks for a fresh check", () => {
  for (const body of [
    null,
    { message: "Forbidden" },
    { error: { code: "OTHER", message: "PRIVATE_SYNTHETIC_MARKER" } },
    { error: { code: "ORIGIN_NOT_ALLOWED" } },
  ]) {
    const { message } = alfredError(403, body, null);
    assert.match(message, /denied access/);
    assert.doesNotMatch(message, /verification|PRIVATE_SYNTHETIC/);
  }
  assert.match(
    alfredError(403, { error: { code: "VERIFICATION_FAILED" } }, null).message,
    /fresh check/
  );
});

test("HTTP 413 identifies an oversized request, including gateway responses", () => {
  for (const body of [null, { error: { code: "PAYLOAD_TOO_LARGE" } }]) {
    const { message } = alfredError(413, body, null);
    assert.match(message, /request was too large/);
    assert.doesNotMatch(message, /500 characters/);
  }
});

test("retry gates use contractual timing and keep visitor messages separate", () => {
  const now = Date.UTC(2026, 11, 29, 20);
  const at = (status, code, retryAfter, header = null) =>
    alfredError(
      status,
      { error: { code, retryAfter, message: "PRIVATE_SYNTHETIC_MARKER" } },
      header,
      now
    );
  assert.match(at(403, "VERIFICATION_FAILED").message, /fresh check/);
  const visitor = at(429, "VISITOR_MINUTE_LIMIT", 23);
  assert.match(visitor.message, /short-term/);
  assert.equal(visitor.retryAt, now + 23_000);
  assert.match(at(429, "VISITOR_DAY_LIMIT", 7200).message, /daily visitor/);
  const monthly = at(429, "GLOBAL_MONTH_LIMIT", 170000);
  assert.equal(monthly.retryAt, now + 170_000_000);
  assert.match(monthly.message, /temporarily unavailable.*local time/);
  assert.doesNotMatch(monthly.message, /GLOBAL_MONTH_LIMIT|PRIVATE_SYNTHETIC/);
  const unknown = at(429, "GLOBAL_MONTH_LIMIT", "invalid");
  assert.equal(unknown.retryAt, null);
  assert.doesNotMatch(unknown.message, /local time/);
  assert.equal(
    at(429, "GLOBAL_MONTH_LIMIT", undefined, "55").retryAt,
    now + 55_000
  );
  assert.match(at(503, "DISABLED").message, /paused/);
  assert.equal(at(503, "DISABLED").retryAt, null);
  assert.match(at(503, "OTHER").message, /unavailable/);
  assert.match(at(400, "INVALID_REQUEST").message, /500 characters/);
});

test("Alfred sends only the two agreed request fields with no redirects", async t => {
  const signal = new AbortController().signal;
  const fake = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ reply: "<b>Plain text</b>", source: "generated" })
  );
  assert.deepEqual(
    await askAlfred(
      "https://mock.example/v1/ask",
      "Question",
      "synthetic-widget-token",
      signal
    ),
    { text: "<b>Plain text</b>", source: "generated" }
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
  assert.equal(request.cache, "no-store");
  await assert.rejects(
    askAlfred(endpoint, " ", "new", signal),
    /500 characters/
  );
  assert.equal(fake.mock.callCount(), 1);
  fake.mock.mockImplementation(async () =>
    Response.json({ reply: "Prepared", source: "prewritten" })
  );
  assert.deepEqual(await askAlfred(endpoint, "Question", "new", signal), {
    text: "Prepared",
    source: "prewritten",
  });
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
    /unreadable reply/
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
  const { code } = await transformWithOxc(
    await readFile(source, "utf8"),
    source.pathname
  );
  const module = await import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
  assert.match(
    module.localOutcome("What is FileSling?", "reply").reply,
    /Raspberry Pi/
  );
  assert.match(
    module.localOutcome("How does Loc's AI server work?", "reply").reply,
    /Ubuntu Server/
  );
  assert.match(
    module.localOutcome("What did Loc build at Neptune?", "reply").reply,
    /TypeScript and Node.js mobile backend/
  );
  assert.match(
    module.localOutcome("What is MacCleaner?", "reply").reply,
    /Trash/
  );
  assert.match(
    module.localOutcome("What's the weather?", "reply").reply,
    /don't have enough public information/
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
