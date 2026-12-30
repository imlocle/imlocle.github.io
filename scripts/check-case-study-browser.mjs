// Run after npm run build with Chrome/Chromium. Set CHROME_PATH on non-macOS systems.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import { preview } from "vite";

import { alfredConfig } from "../dist-ssr/entry-server.js";

if (alfredConfig) {
  assert.equal(
    alfredConfig.endpoint,
    "https://mock.example/v1/ask",
    "Browser fixtures require the reserved mock.example endpoint"
  );
}

const previewServer = await preview({
  logLevel: "silent",
  preview: { host: "127.0.0.1", port: 0 },
});
const site = `http://127.0.0.1:${previewServer.httpServer.address().port}`;
const profile = await mkdtemp(join(tmpdir(), "case-study-chrome-"));
const chrome = spawn(
  process.env.CHROME_PATH ??
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  [
    "--headless=new",
    "--no-first-run",
    "--disable-background-networking",
    "--disable-component-update",
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" }
);
const closed = new Promise(resolve => {
  chrome.once("exit", resolve);
  chrome.once("error", resolve);
});
let socket;
const screenshotDir = process.env.CASE_STUDY_SCREENSHOTS;
const storyGroups = {
  "ai-server": ["server-workflows", "workload-queue"],
  alfred: ["alfred-flow"],
  maccleaner: ["cleanup-flow"],
};

try {
  const deadline = Date.now() + 10_000;
  let port;
  while (!port && Date.now() < deadline && chrome.exitCode === null) {
    try {
      [port] = (
        await readFile(join(profile, "DevToolsActivePort"), "utf8")
      ).split("\n");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await delay(100);
    }
  }
  assert.ok(port, "Chrome must start with a local DevTools port");
  const [tab] = await fetch(`http://127.0.0.1:${port}/json/list`).then(
    response => response.json()
  );
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  const pending = new Map();
  const errors = [];
  const requests = [];
  let nextId = 0;
  let load;
  socket.addEventListener("message", event => {
    const { id, method, params, result, error } = JSON.parse(event.data);
    if (id) pending.get(id)?.(result, error);
    if (method === "Page.loadEventFired") load?.();
    if (method === "Runtime.exceptionThrown")
      errors.push(params.exceptionDetails.text);
    if (method === "Runtime.consoleAPICalled" && params.type === "error") {
      errors.push(
        params.args.map(arg => arg.value ?? arg.description).join(" ")
      );
    }
    if (method === "Network.requestWillBeSent") {
      requests.push({
        url: params.request.url,
        method: params.request.method,
        type: params.type,
      });
    }
    if (
      method === "Network.responseReceived" &&
      params.response.status >= 400
    ) {
      errors.push(`HTTP ${params.response.status} for ${params.response.url}`);
    }
  });

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++nextId;
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error("DevTools timeout: " + method));
      }, 10_000);
      pending.set(id, (result, error) => {
        clearTimeout(timeout);
        pending.delete(id);
        if (error) reject(new Error(method + ": " + error.message));
        else resolve(result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    assert.ok(!exceptionDetails, exceptionDetails?.exception?.description);
    return result.value;
  }

  async function visit(path) {
    const loaded = new Promise(resolve => {
      load = resolve;
    });
    const navigation = await send("Page.navigate", { url: site + path });
    assert.ok(!navigation.errorText, navigation.errorText);
    const timeout = AbortSignal.timeout(10_000);
    await Promise.race([
      loaded,
      new Promise((_, reject) => {
        timeout.addEventListener("abort", () => reject(timeout.reason), {
          once: true,
        });
      }),
    ]);
    await evaluate(`Promise.all([...document.images].map(image => {
      image.loading = "eager";
      return image.decode();
    }))`);
  }

  async function selectNext(name, expected = "2") {
    const group = JSON.stringify(name);
    // Native radio arrows should move focus, selection, and the visible explanation together.
    await evaluate(
      `document.querySelector('input[name=' + ${group} + ']:checked').focus()`
    );
    for (const type of ["keyDown", "keyUp"]) {
      await send("Input.dispatchKeyEvent", {
        type,
        key: "ArrowRight",
        code: "ArrowRight",
        windowsVirtualKeyCode: 39,
      });
    }
    assert.deepEqual(
      await evaluate(`(() => {
      const checked = document.querySelector('input[name=' + ${group} + ']:checked');
      const explanation = document.getElementById(checked.getAttribute('aria-describedby'));
      const figure = checked.closest('figure');
      return [checked.value, checked === document.activeElement, checked.matches(':focus-visible'),
        explanation.getClientRects().length > 0,
        [...figure.querySelectorAll('.scenario-result')].filter(result => result.getClientRects().length).length];
    })()`),
      [expected, true, true, true, 1],
      name
    );
  }

  for (const method of ["Page.enable", "Runtime.enable", "Network.enable"])
    await send(method);
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });

  const fixture = () => {
    const originalFetch = window.fetch.bind(window);
    const originalTimer = window.setTimeout.bind(window);
    window.alfredFixture = { widgets: 0, removed: 0, calls: [], mode: "reply" };
    const state = window.alfredFixture;
    window.setTimeout = (task, ms, ...args) =>
      originalTimer(
        task,
        ms === 20_000 && state.mode === "timeout" ? 250 : ms,
        ...args
      );
    window.turnstile = {
      render(container, options) {
        state.widgets++;
        state.action = options.action;
        if (state.mode === "verification") options["error-callback"]();
        else {
          const verify = document.createElement("button");
          verify.type = "button";
          verify.textContent = "Complete test verification";
          verify.addEventListener("click", () =>
            options.callback("fixture-token-" + state.widgets)
          );
          container.replaceChildren(verify);
        }
        return String(state.widgets);
      },
      remove() {
        state.removed++;
        document.querySelector(".alfred-verification button")?.remove();
      },
    };
    window.fetch = (url, request) => {
      if (url !== "https://mock.example/v1/ask")
        return originalFetch(url, request);
      state.calls.push(JSON.parse(request.body));
      switch (state.mode) {
        case "monthly":
          return Promise.resolve(
            Response.json(
              { error: { code: "GLOBAL_MONTH_LIMIT", retryAfter: 86400 } },
              { status: 429 }
            )
          );
        case "monthlyUnknown":
          return Promise.resolve(
            Response.json(
              { error: { code: "GLOBAL_MONTH_LIMIT" } },
              { status: 429 }
            )
          );
        case "visitor":
          return Promise.resolve(
            Response.json(
              { error: { code: "VISITOR_MINUTE_LIMIT", retryAfter: 1 } },
              { status: 429 }
            )
          );
        case "disabled":
          return Promise.resolve(
            Response.json({ error: { code: "DISABLED" } }, { status: 503 })
          );
        case "unavailable":
          return Promise.resolve(
            Response.json({ error: { code: "UNAVAILABLE" } }, { status: 503 })
          );
        case "unexpected":
          return Promise.resolve(Response.json({ reply: 42 }));
        case "network":
          return Promise.reject(new TypeError("Synthetic offline error"));
        case "timeout":
        case "pending":
          return new Promise((_, reject) => {
            request.signal.addEventListener(
              "abort",
              () => {
                state.aborted = true;
                reject(request.signal.reason);
              },
              { once: true }
            );
          });
        default:
          return Promise.resolve(
            Response.json({
              source: "generated",
              reply: '<img src="/must-not-load" onerror="alert(1)">',
            })
          );
      }
    };
  };

  if (alfredConfig)
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `(${fixture})()`,
    });

  async function pressEnter() {
    for (const type of ["keyDown", "keyUp"]) {
      await send("Input.dispatchKeyEvent", {
        type,
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
        ...(type === "keyDown" ? { text: "\r", unmodifiedText: "\r" } : {}),
      });
    }
  }

  async function openQuestion(index = 0) {
    await evaluate(
      `document.querySelectorAll('.alfred-answers summary')[${index}].focus()`
    );
    await pressEnter();
    assert.deepEqual(
      await evaluate(`(() => {
      const question = document.querySelectorAll('.alfred-answers details')[${index}];
      return [question.open, question.querySelector('summary').matches(':focus-visible'),
        question.querySelector('.alfred-answer a').getClientRects().length > 0];
    })()`),
      [true, true, true]
    );
  }

  async function until(expression) {
    for (let attempt = 0; attempt < 80; attempt++) {
      if (await evaluate(expression)) return;
      await delay(25);
    }
    assert.fail("Timed out waiting for " + expression);
  }

  async function captureAlfred(name, selector = "#ask-alfred") {
    if (!screenshotDir) return;
    await evaluate(
      `document.querySelector(${JSON.stringify(selector)}).scrollIntoView()`
    );
    const { data } = await send("Page.captureScreenshot");
    await writeFile(
      join(screenshotDir, name + ".png"),
      Buffer.from(data, "base64")
    );
  }

  for (const width of [375, 768, 1024, 1440]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    for (const [id, path] of [
      ["home", "/"],
      ["projects", "/projects/"],
      ["experience", "/experience/"],
      ["contact", "/contact/"],
      ["writing", "/writing/"],
      ...Object.keys(storyGroups).map(id => [id, `/projects/${id}/`]),
    ]) {
      await visit(path);
      assert.ok(
        await evaluate("document.documentElement.scrollWidth <= innerWidth"),
        `${path} at ${width}px`
      );
      assert.ok(
        await evaluate(`[...document.querySelectorAll('figure, .flow-zone')].every(
        node => node.scrollWidth <= node.clientWidth && node.getBoundingClientRect().right <= innerWidth
      )`),
        `figure bounds for ${path} at ${width}px`
      );
      assert.ok(
        await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
      );
      assert.ok(
        await evaluate(`[...document.querySelectorAll('.gentle-entrance, [data-reveal]')].every(
        node => getComputedStyle(node).animationName === 'none'
      )`)
      );
      if (id === "home" || id === "projects") {
        assert.equal(
          await evaluate(
            "getComputedStyle(document.querySelector('.project-tiles')).gridTemplateColumns.split(' ').length"
          ),
          width === 375 ? 1 : 2
        );
      }
      if (id === "alfred") {
        const count = requests.length;
        if (!alfredConfig)
          await captureAlfred(`alfred-static-collapsed-${width}`);
        await openQuestion();
        if (!alfredConfig)
          for (let index = 1; index < 8; index++) await openQuestion(index);
        assert.equal(
          requests.length,
          count,
          "Reviewed answers make no network requests"
        );
        assert.ok(
          await evaluate(
            "document.querySelector('#ask-alfred').scrollWidth <= document.querySelector('#ask-alfred').clientWidth"
          )
        );
        if (alfredConfig)
          assert.deepEqual(
            await evaluate(
              "[alfredFixture.widgets, alfredFixture.calls.length]"
            ),
            [0, 0]
          );
        else
          assert.match(
            await evaluate(
              "document.querySelector('#ask-alfred > p').textContent"
            ),
            /^Explore Loc's engineering experience, technical background and personal projects through a selection of frequently asked questions\.$/
          );
        await captureAlfred(
          `alfred-${alfredConfig ? "enabled" : "static-expanded"}-${width}`
        );
      }
      if (width === 375 || width === 1440) {
        if (screenshotDir && id !== "home") {
          const { cssContentSize } = await send("Page.getLayoutMetrics");
          const { data } = await send("Page.captureScreenshot", {
            captureBeyondViewport: true,
            clip: {
              x: 0,
              y: 0,
              width,
              height: Math.ceil(cssContentSize.height),
              scale: 1,
            },
          });
          await writeFile(
            join(screenshotDir, `${id}-${width}.png`),
            Buffer.from(data, "base64")
          );
        }
        const requestsBefore = requests.length;
        for (const name of storyGroups[id] ?? []) {
          const count = await evaluate(
            `document.querySelectorAll('input[name="${name}"]').length`
          );
          for (let choice = 2; choice <= count; choice++) {
            await selectNext(name, String(choice));
          }
        }
        assert.equal(
          requests.length,
          requestsBefore,
          "scenario selection must make no requests"
        );
      }
    }
  }

  if (alfredConfig) {
    const form = "document.querySelector('#ask-alfred form')";
    const submit = `${form}.querySelector('button[type=submit]')`;
    const status = `${form}.querySelector('.form-status').textContent`;
    async function begin(mode) {
      await evaluate(`alfredFixture.mode = ${JSON.stringify(mode)};
        document.querySelector('#alfred-question').focus()`);
      if (!(await evaluate("document.querySelector('#alfred-question').value")))
        await send("Input.insertText", { text: "What does Loc build?" });
      await evaluate(submit + ".click()");
    }
    async function sendQuestion(mode) {
      await begin(mode);
      await until("!!document.querySelector('.alfred-verification button')");
      await evaluate(
        "document.querySelector('.alfred-verification button').click()"
      );
      await until(submit + ".getAttribute('aria-disabled') === 'false'");
      await evaluate(submit + ".click(); " + form + ".requestSubmit()");
    }

    async function askReviewed() {
      const before = await evaluate(
        "[alfredFixture.widgets, alfredFixture.calls.length]"
      );
      const networkBefore = requests.length;
      await evaluate(
        "document.querySelector('#alfred-question').focus(); document.querySelector('#alfred-question').select()"
      );
      await send("Input.insertText", { text: "  WHAT   IS AETHRA SYSTEMS  " });
      await until(submit + ".textContent.includes('Show portfolio answer')");
      await evaluate(submit + ".click()");
      await until(
        "document.querySelector('.alfred-reply:last-child')?.textContent.includes('Prepared portfolio answer')"
      );
      assert.deepEqual(
        await evaluate(
          `[...document.querySelectorAll('.alfred-reply:last-child a')].map(link => link.getAttribute('href'))`
        ),
        ["/experience/#aethra", "https://aethrasystems.com/"]
      );
      assert.deepEqual(
        await evaluate("[alfredFixture.widgets, alfredFixture.calls.length]"),
        before
      );
      assert.equal(requests.length, networkBefore);
    }

    await visit("/projects/alfred/?fixture=reviewed");
    await askReviewed();
    await visit("/projects/alfred/#ask-alfred");
    await until("!!document.querySelector('#alfred-question')");
    await evaluate(submit + ".click()");
    await until(
      "document.querySelector('#alfred-validation').textContent.includes('500')"
    );
    assert.equal(await evaluate("alfredFixture.widgets"), 0);
    await begin("verification");
    await until(submit + ".textContent.includes('Retry verification')");
    assert.equal(await evaluate("alfredFixture.calls.length"), 0);
    await sendQuestion("reply");
    await until("!!document.querySelector('.alfred-reply')");
    assert.deepEqual(await evaluate("alfredFixture.calls"), [
      { question: "What does Loc build?", turnstileToken: "fixture-token-2" },
    ]);
    assert.equal(await evaluate("alfredFixture.action"), "alfred_ask");
    assert.equal(
      await evaluate("document.querySelector('.alfred-reply img')"),
      null
    );
    assert.match(
      await evaluate("document.querySelector('.alfred-reply').textContent"),
      /AI-generated answer.*<img/s
    );
    await captureAlfred("alfred-generated", ".alfred-custom");

    await sendQuestion("pending");
    await until(status + ".includes('Sending')");
    assert.equal(await evaluate("alfredFixture.calls.length"), 2);
    await captureAlfred("alfred-loading", ".alfred-custom");
    const stop = `${form}.querySelector('button[type=button]')`;
    assert.equal(await evaluate(stop + ".textContent"), "Stop waiting");
    await evaluate(stop + ".focus()");
    await pressEnter();
    await until("alfredFixture.aborted === true");
    assert.match(
      await evaluate(status),
      /Stopped waiting.*may still be processing/
    );
    assert.equal(await evaluate(submit + " === document.activeElement"), true);

    for (const [mode, message] of [
      ["timeout", "timed out"],
      ["network", "Check your connection"],
      ["unexpected", "unreadable reply"],
      ["unavailable", "temporarily unavailable"],
      ["visitor", "short-term question limit"],
      ["monthly", "local time"],
    ]) {
      await sendQuestion(mode);
      await until(status + ".includes(" + JSON.stringify(message) + ")");
      if (mode === "visitor" || mode === "monthly") {
        const before = await evaluate(
          "[alfredFixture.widgets, alfredFixture.calls.length]"
        );
        assert.equal(
          await evaluate(submit + ".getAttribute('aria-disabled')"),
          "true"
        );
        await evaluate(form + ".requestSubmit()");
        if (mode === "visitor")
          await until(submit + ".getAttribute('aria-disabled') === 'false'");
        assert.deepEqual(
          await evaluate("[alfredFixture.widgets, alfredFixture.calls.length]"),
          before
        );
      }
    }
    assert.equal(
      await evaluate("document.querySelectorAll('.alfred-reply').length"),
      1
    );
    await askReviewed();
    await openQuestion();
    await captureAlfred("alfred-monthly", ".alfred-custom");
    for (const [mode, message] of [
      ["disabled", "paused"],
      ["monthlyUnknown", "temporarily unavailable"],
    ]) {
      await visit("/projects/alfred/");
      await sendQuestion(mode);
      await until(status + ".includes(" + JSON.stringify(message) + ")");
      assert.equal(
        await evaluate(submit + ".getAttribute('aria-disabled')"),
        "true"
      );
      assert.doesNotMatch(await evaluate(status), /local time/);
    }
    console.log(
      "Alfred fixture checks passed, including verification, cancellation, timeout and retry gates."
    );
  }

  // Also exercise the simulation when the browser loads only HTML, CSS, and images.
  await send("Emulation.setScriptExecutionDisabled", { value: true });
  await visit("/projects/ai-server/");
  await selectNext("server-workflows");
  await visit("/projects/alfred/");
  for (let index = 0; index < 8; index++) await openQuestion(index);

  assert.deepEqual(errors, []);
  assert.ok(requests.length > 0);
  for (const request of requests) {
    assert.ok(
      request.url.startsWith(site + "/"),
      "external request: " + request.url
    );
    assert.equal(request.method, "GET", request.url);
    assert.ok(!["Fetch", "XHR"].includes(request.type), request.url);
  }
  console.log(
    "Browser checks passed at 375, 768, 1024, and 1440px. Keyboard and no-script scenarios made no API requests."
  );
} finally {
  socket?.close();
  chrome.kill();
  await closed;
  await new Promise(resolve => previewServer.httpServer.close(resolve));
  await rm(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  });
}
