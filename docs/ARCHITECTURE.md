# Architecture

The portfolio is a static multipage site built from React components. Each canonical URL has its own HTML file. React enhances the rendered markup in the browser. Navigation uses ordinary links and full document loads.

| Area                                                               | Responsibility                                                                               |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| [Routes](../src/routes.ts) and [page loader](../src/pageLoader.ts) | Canonical metadata, navigation, legacy URL handling, page selection                          |
| [App shell](../src/App.tsx) and [pages](../src/pages)              | Skip link, navigation, main landmark, footer, and page composition                           |
| [Components](../src/components)                                    | Shared page UI, navigation, stories and figures, contact forms, and Alfred                   |
| [Content](../src/data)                                             | Experience, projects, case studies, company coverage, Medium snapshots, and reviewed answers |
| [CSS](../src/styles/theme.css)                                     | Shared tokens, component styles, and responsive layouts                                      |
| [Assets](../public) and [bundled images](../src/assets)            | Stable URLs for public assets and Vite-managed imports for component assets                  |
| [Scripts](../scripts)                                              | Static generation, build checks, content import, browser verification, and releases          |

## Build and browser lifecycle

`npm run build` runs TypeScript project checks, builds browser assets, compiles a server entry to `dist-ssr/`, then generates the site. [The server entry](../src/entry-server.tsx) calls the same page loader as the browser and renders the app with `renderToString`. [The prerender script](../scripts/prerender.mjs) injects the result into the Vite template with page metadata, `data-path`, and page-specific policy. Only `dist/` is published.

```mermaid
flowchart LR
  Source["React pages and source-controlled data"] --> Client["Vite browser build"]
  Source --> Server["Vite server build"]
  Client --> Render["Node prerender script"]
  Server --> Render
  Render --> Output["dist: HTML, assets, sitemap and robots"]
  Output --> Pages["GitHub Pages"]
  Pages --> Browser["Browser renders HTML and hydrates React"]
```

[The browser entry](../src/main.tsx) checks legacy links first. It hydrates a prerendered root using `data-path` and mounts into the empty Vite development shell otherwise. Home loads eagerly and the other page modules are imported on demand. Known legacy path files contain a visible destination link and use JavaScript to preserve query strings and fragments where supported. The build also writes `404.html` and a non-indexed Work directory.

## Runtime boundaries

Page content comes from local records. Form fields, verification status, and Alfred replies use component state. [The submission hook](../src/utils/useSubmission.ts) handles one active request, timeout, cancellation, and visitor-facing status. The browser submits configured Contact messages to Web3Forms and configured Alfred questions to API Gateway. Verification uses optional hCaptcha for Contact and on-demand Cloudflare Turnstile for Alfred. Medium is queried by the importer, outside page rendering. See [Security](SECURITY.md) for data and policy boundaries.

Native links, reviewed Alfred questions, and radio-driven case study figures work from generated HTML and CSS. JavaScript adds the mobile drawer, scroll effects, and request forms. Local artwork, responsive images, lazy-loaded images, and route splitting keep runtime work limited without depending on external content fetches. Static generation requires a rebuild for edits and duplicates the app shell across pages. It keeps request-time portfolio rendering independent of an application server. See [decision records](decisions/README.md).
