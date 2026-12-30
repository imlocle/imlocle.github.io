# imlocle.com

My engineering portfolio documents my professional experience, personal projects, and technical writing. It includes project case studies, a contact page, and Alfred, an assistant for exploring the portfolio.

[Visit imlocle.com](https://imlocle.com)

React, TypeScript, Vite, and CSS power the site. The build renders React to HTML for each route, and GitHub Pages serves the resulting files. The browser hydrates the HTML to add interactive features. Medium posts are imported into source-controlled data. The optional contact form uses Web3Forms, and custom Alfred questions use a separate API.

Alfred's reviewed answers are part of the static HTML and work without JavaScript, verification, or network requests. Production uses reviewed answers as the complete public experience. Enabled builds can send verified custom questions to the [Alfred backend](https://github.com/imlocle/alfred-ai-assistant).

## Local development

Use Node 22.13 or later on the 22.x line, or Node 24 or newer, and npm.

```sh
npm ci
npm run dev
```

Use [.env.example](.env.example) as the configuration reference. The site and reviewed answers build with integrations disabled. The development server includes a local Contact fixture and can enable a local Alfred fixture.

```sh
npm run lint:check
npm run format:check
VITE_ALFRED_ENABLED=false npm run build
npm run test:site
npm run test:alfred
```

The build writes the deployable site to `dist/`. Preview that directory to check real HTML routes. The deployment workflow publishes from `main` to `gh-pages`. See the release guide before changing deployment settings or triggering a release.

## Documentation

| Guide                                              | Covers                                                        |
| -------------------------------------------------- | ------------------------------------------------------------- |
| [Architecture](docs/ARCHITECTURE.md)               | Rendering, routing, components, and integration boundaries    |
| [Development](docs/DEVELOPMENT.md)                 | Local setup, commands, environment variables, and fixtures    |
| [Design system](docs/DESIGN_SYSTEM.md)             | CSS tokens, layout, and interaction patterns                  |
| [Content maintenance](docs/CONTENT_MANAGEMENT.md)  | Experience, projects, writing, links, and assets              |
| [Alfred integration](docs/ALFRED_INTEGRATION.md)   | Reviewed answers, custom questions, and API behavior          |
| [Security and privacy](docs/SECURITY.md)           | Trust boundaries, public configuration, and external services |
| [Testing](docs/TESTING.md)                         | Build assertions, browser fixtures, and manual checks         |
| [Deployment](docs/DEPLOYMENT.md)                   | Pages, release workflow, activation, and rollback             |
| [Accessibility](docs/ACCESSIBILITY.md)             | Semantics, input, focus, motion, and fallback behavior        |
| [SEO](docs/SEO.md)                                 | Metadata, social previews, and indexing                       |
| [Architecture decisions](docs/decisions/README.md) | Trade-offs and criteria for revisiting current choices        |

See [contribution guidelines](CONTRIBUTING.md) and [repository agent instructions](AGENTS.md) for change and review expectations. The project catalog links to the source repositories for individual projects.
