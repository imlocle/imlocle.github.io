# imlocle.com

My personal site, with separate pages for professional experience and projects I build in my own time.

## Development

Use Node 22.12.0 or newer and install the locked dependencies with `npm ci`. Run `npm run dev` for the Vite development server.

Run `npm run build` to generate the static site in `dist/`. GitHub Pages serves that directory on the custom domain. The build uses the React pages and shared records to render directory indexes, metadata, a sitemap, and compatibility pages for old links. Open a static server rooted at `dist/` to check direct links and refresh behavior.

```sh
npm run lint:check
npm run format:check
npm run build
npm run test:site
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

The optional Alfred demo uses `VITE_API_URL`. The backend’s default API Gateway stage exposes `/v1/ask`. The site accepts the base URL, a URL ending in `/v1`, or the complete endpoint. The contact form uses `VITE_WEB3FORMS_ACCESS_KEY`. Vite exposes both variables to browsers. Without them, visitors can read the Alfred story and use LinkedIn for contact. Use mock responses when testing either integration.

Writing reads the last saved Medium feed in `src/data/medium-posts.json`. The local site build does not refresh the feed.
