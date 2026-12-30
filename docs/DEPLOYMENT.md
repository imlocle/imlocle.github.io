# Deployment

[Deploy to GitHub Pages](../.github/workflows/deploy.yml) runs on pushes to `main` or on manual dispatch from `main`. The job checks out the revision on Ubuntu, uses Node 22, runs `npm install` and `npm run build`, and publishes `dist/` to `gh-pages` with cleanup enabled. The published source branch is separate from the source code. [CNAME](../public/CNAME) declares `imlocle.com`. The repository does not manage DNS or establish the live Pages settings, provider, or DNS record values. Check the Pages source, custom domain, and HTTPS in repository settings during an authorized release.

The [Medium refresh](../.github/workflows/fetch-medium.yml) runs Tuesday at 16:00 UTC or on manual dispatch and can commit feed data and covers. It does not explicitly invoke the deployment workflow. GitHub documents that a push using the default Actions token does not start a second push-triggered workflow. Inspect the actual deploy and Pages publication results, and arrange an authorized manual deployment for a feed revision if needed. [GitHub token behavior](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)

## Repository Actions settings

| Name                               | Workflow source               | Build use                                                      |
| ---------------------------------- | ----------------------------- | -------------------------------------------------------------- |
| `VITE_ALFRED_ENABLED`              | Variable, defaults to `false` | Allows the custom form when exact `true`                       |
| `VITE_TURNSTILE_SITE_KEY`          | Variable                      | Public Cloudflare site key                                     |
| `VITE_API_URL`                     | Secret                        | Public HTTPS API origin, `/v1`, or `/v1/ask` URL               |
| `VITE_WEB3FORMS_ACCESS_KEY`        | Secret                        | Public form identifier, with link fallback if absent           |
| `VITE_WEB3FORMS_HCAPTCHA_SITE_KEY` | Variable                      | Optional public hCaptcha key, paired with provider enforcement |

Settings consumed by Vite are public in the output. `VITE_ALFRED_MOCK` is a local development flag. Backend secrets belong on the backend.

## Release and verification

1. Validate the intended revision and settings using [Testing](TESTING.md). Keep `VITE_ALFRED_ENABLED=false` for a release with reviewed answers only. If Contact is configured it remains independent of that flag.
2. For an authorized versioned release, [the release script](../scripts/release.sh) is invoked with `make release V=X.Y.Z`. It requires a clean `dev` and synchronized branch ancestry. It bumps the manifest and lockfile, fast-forwards local `main`, runs `make check` and Alfred tests, tags the release and atomically pushes `dev`, `main`, and the tag. This can publish the site. The npm package also exposes direct publishing commands. Use the reviewed Actions route for normal releases.
3. Confirm the deploy built the expected commit and updated the publishing branch. Inspect the public revision separately from the build job. Check HTTPS, canonical URLs, direct story loads, sitemap, Writing freshness, Contact behavior, and the Alfred flags. Compare assets and console errors with the locally verified build.

If a deployment fails, inspect Actions logs for installation, prerender configuration, or publish errors; then inspect Pages source and permissions separately. If the artifact lacks expected content, compare generated HTML against the source revision. Site rollback uses an approved revert on `main` or an approved rebuild from a known-good revision, followed by another publication check.

## Alfred activation and pause

1. Maintain a paused public frontend until backend readiness and public activation are separately approved. Verify the production origin, Turnstile hostname and action, readable retry responses, and a genuine model reply in an approved controlled environment. Backend health alone does not establish this.
2. In **Settings → Secrets and variables → Actions**, configure the approved public endpoint and site key with the settings above, then set `VITE_ALFRED_ENABLED=true`.
3. Dispatch **Deploy to GitHub Pages** on `main` for the approved revision. Check the published story, confirm static answers stay independent, and verify the authorized production custom-question flow.
4. To pause, disable inference server-side through the approved backend process first, set `VITE_ALFRED_ENABLED=false`, and redeploy. Confirm the published story offers the eight reviewed answers without custom controls or service-status notices.
