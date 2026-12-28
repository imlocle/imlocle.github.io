// Run after npm run build with Chrome/Chromium. Set CHROME_PATH on non-macOS systems.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import { preview } from "vite";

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
      if (id === "alfred")
        assert.match(
          await evaluate("document.querySelector('#ask-alfred').innerText"),
          /paused/
        );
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

  // Also exercise the simulation when the browser loads only HTML, CSS, and images.
  await send("Emulation.setScriptExecutionDisabled", { value: true });
  await visit("/projects/ai-server/");
  await selectNext("server-workflows");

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
