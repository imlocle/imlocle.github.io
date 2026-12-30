# Development

Use npm and the committed [lockfile](../package-lock.json). [The package manifest](../package.json) supports Node `^22.13.0 || >=24`. Local Make targets generally load nvm and select Node 24. GitHub Actions selects Node 22. On systems where Make uses a shell that does not support `source`, use the npm commands directly or specify `SHELL=/bin/bash` for Make. Python 3 is optional for the Make static preview, and local Chrome or Chromium is needed for browser checks.

```sh
npm ci
npm run dev -- --host localhost --port 5173 --strictPort
```

Start from [.env.example](../.env.example) and use an ignored `.env.local` for local overrides. Restart Vite after changes. These values are public if embedded in a build.

| Variable                           | Purpose                                                                                                                     |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `VITE_ALFRED_ENABLED`              | Exact `true` opts a production build into custom questions. Use `false` for normal local work.                              |
| `VITE_API_URL`                     | HTTPS API origin, `/v1` base, or `/v1/ask` URL for an enabled build.                                                        |
| `VITE_TURNSTILE_SITE_KEY`          | Public Turnstile key for an enabled build.                                                                                  |
| `VITE_ALFRED_MOCK`                 | Exact `true` shows the local fixture at `http://localhost:5173/projects/alfred/#ask-alfred` in the Vite development server. |
| `VITE_WEB3FORMS_ACCESS_KEY`        | Public Web3Forms form identifier. An empty value shows contact alternatives in the built site.                              |
| `VITE_WEB3FORMS_HCAPTCHA_SITE_KEY` | Optional public widget key, paired with provider-side enforcement and a form identifier.                                    |

The Contact development fixture selects success and failure responses on loopback hosts without sending a message. When a configured hCaptcha production artifact is previewed on loopback, the widget displays an explanatory message and submission remains unavailable. Alfred's fixture covers replies, slow responses, short and global limits, monthly exhaustion, disabled and unavailable service, verification failure, network failure, malformed replies, and timeout. See [Testing](TESTING.md) for the synthetic production form.

| Command                                                         | Result                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------ |
| `npm run build`                                                 | Type-check, build browser and server bundles, and prerender routes |
| `npm run preview -- --host 127.0.0.1`                           | Serve a completed build with Vite preview                          |
| `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist` | Serve actual directory indexes without Vite's routing behavior     |
| `npm run lint:check`, `npm run format:check`                    | Check source without rewriting it                                  |
| `npm run lint`, `npm run format`                                | Apply fixes to source files within the scripts' scope              |
| `npm run test:site`, `npm run test:alfred`                      | Check built output and targeted behavior after building            |
| `make check`                                                    | Lint, check formatting, build, and run site tests                  |
| `make preview PORT=4173`                                        | Rebuild and serve files on loopback                                |

If npm rejects the engine, compare `node -v` with the manifest. If an enabled build rejects the Alfred configuration, check the HTTPS path and key or explicitly rebuild with `VITE_ALFRED_ENABLED=false`. If the Alfred fixture is missing, confirm the exact hostname and port and restart Vite. If tests report missing output or stale markup, rebuild under the flags the test expects.
