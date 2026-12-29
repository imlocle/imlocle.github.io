# imlocle.com

My personal site, with separate pages for professional experience and projects I build in my own time.

## Development

Use Node 22.13 or later on the 22.x line, or Node 24 or newer, and install the locked dependencies with `npm ci`. Run `npm run dev` for the Vite development server.

Run `npm run build` to generate the static site in `dist/`. GitHub Pages serves that directory on the custom domain. The build uses the React pages and shared records to render directory indexes, metadata, a sitemap, and compatibility pages for old links. Open a static server rooted at `dist/` to check direct links and refresh behavior.

```sh
npm run lint:check
npm run format:check
npm run build
npm run test:site
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

The [Alfred story and demo](https://imlocle.com/projects/alfred/#ask-alfred) defaults to paused. After the backend rollout is verified and activation is approved, go to **Settings → Secrets and variables → Actions**. Under **Variables**, set `VITE_TURNSTILE_SITE_KEY` to the public widget key and `VITE_ALFRED_ENABLED` to `true`. Under **Secrets**, set `VITE_API_URL` to the HTTPS API origin, origin plus `/v1`, or the full `/v1/ask` endpoint. The URL is compiled into the public bundle even though the workflow reads it from Secrets. The Turnstile secret lives on the backend. The enabled build fails on invalid configuration and scopes the widget and API content policy to the Alfred story.

Run **Deploy to GitHub Pages** from `main` to pick up approved setting changes. The workflow also runs on pushes to `main`. To pause the demo, disable the backend first, set `VITE_ALFRED_ENABLED=false`, and run the workflow again. Use `npm run test:alfred` after a disabled build and after an isolated enabled build with synthetic configuration.

Writing uses the saved Medium RSS feed in `src/data/medium-posts.json`. Run `make update-medium` to refresh the feed and cache missing WebP covers in `public/writing/`, then run `make check` to rebuild and verify the page. The scheduled fetch saves the same files. Publishing uses the normal release workflow.

Medium's RSS feed omits profile pins. Set the featured stories and their order in `src/data/medium-featured.json` using the IDs at the ends of their Medium URLs. The importer keeps saved featured stories when they age out of the feed.

### Local Alfred demo

Copy the two safe flags below to your ignored `.env.local`, then restart Vite.

```dotenv
VITE_ALFRED_ENABLED=false
VITE_ALFRED_MOCK=true
```

Run `npm run dev -- --host localhost --port 5173 --strictPort` and open
[the local Alfred story](http://localhost:5173/projects/alfred/#ask-alfred).
The scenario selector simulates replies, loading, limited capacity, verification
failure, and timeouts. The optional demo is browser-only and uses no Turnstile
or API endpoint. Production builds discard the mock.


Run `node scripts/check-case-study-browser.mjs` after the disabled build to check the case studies in local Chrome. Set `CHROME_PATH` to a Chrome or Chromium executable and optionally set `CASE_STUDY_SCREENSHOTS` to capture desktop and mobile previews. The check serves only the local build.

## Contact form

Set `VITE_WEB3FORMS_ACCESS_KEY` as a repository Actions secret for the production build. The Web3Forms access key identifies the form and is included in the browser bundle. Keep any private service credentials out of `VITE_*` values.

Web3Forms applies its [built-in spam checks](https://docs.web3forms.com/getting-started/customizations/spam-protection). For an additional challenge, enable [hCaptcha enforcement](https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha) in the Web3Forms dashboard and set the corresponding public `VITE_WEB3FORMS_HCAPTCHA_SITE_KEY` as a repository Actions variable. Configure both together. Use the shared public site key documented by Web3Forms for a free plan or the site key configured for your form on a paid plan. Only a configured Contact page allows hCaptcha in its production content security policy.

`npm run dev` on localhost shows a labeled contact preview with selectable success and failure responses, even when keys are configured. The preview simulates submission without sending email or loading hCaptcha. If a production build with hCaptcha is served on localhost, the form shows a verification message and keeps submission disabled. Static builds with no access key show LinkedIn and GitHub alternatives.

## Outbound referrals

Use `ExternalLink` for public outbound destinations that accept query parameters. Its `attribution` prop takes a fixed page or section label, or `false` to preserve an individual URL exactly. The tags describe the site and link placement. Keep visitor data, form values, and identifiers out of those tags. Leave service endpoints, sign-in links, signed URLs, and assets outside referral attribution.

Referral tags let a destination identify visits when it supports them. They do not provide an outbound click count for this site.
