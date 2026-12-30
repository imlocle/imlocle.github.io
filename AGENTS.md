# Repository instructions

This is the imlocle.com portfolio. It uses React, strict TypeScript, Vite, plain CSS, and GitHub Pages. Read the relevant guide in the [README index](README.md#documentation) before changing a feature.

- Put page composition in `src/pages/`, shared UI in `src/components/`, published records in `src/data/`, integration configuration in `src/config/`, and cross-feature helpers in `src/utils/`. Keep route metadata, page loading, and static output in sync. Preserve direct links and legacy compatibility.
- Keep professional experience and personal projects in their respective collections. Check public content against source evidence and distinguish shipped work, experiments, and illustrative examples. Review copy, visual assets, metadata, links, and alt text for private details.
- Preserve the [design system](docs/DESIGN_SYSTEM.md). Use semantic HTML, visible focus, meaningful link names, and reduced-motion support. Check narrow screens and native keyboard interactions. Keep static content usable before hydration.
- Keep Alfred's reviewed answers independent of the API and Turnstile. Use fixtures for frontend tests. The backend owns verification, admission, quotas, and inference. Keep production inference paused unless separately authorized.
- Treat all `VITE_*` values as public. Keep private credentials out of the repository and browser. Render external response text safely and avoid sending visitor data to referral or analytics systems.
- Preserve existing changes. Get explicit authorization for commits, pushes, deployment, production settings, cloud resources, and consequential external actions.
- Run the relevant [checks](docs/TESTING.md). For route or content changes, inspect the prerendered output. For interaction or layout changes, check the affected states locally in a browser.
- Update the guide that owns the behavior you change. Use [Content maintenance](docs/CONTENT_MANAGEMENT.md) for editorial structures, [Alfred integration](docs/ALFRED_INTEGRATION.md) for API behavior, and [Deployment](docs/DEPLOYMENT.md) for release settings. Update a decision record when an architectural choice changes.
