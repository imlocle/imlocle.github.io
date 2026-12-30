# 002. GitHub Pages for static hosting

**Status** Implemented. Retrospective.

## Context

The generated portfolio is a collection of files, with separate services handling the interactive requests that require processing.

## Decision

Build from `main` and publish `dist/` to the `gh-pages` branch with the portfolio's custom domain.

## Alternatives and trade-offs

An object store with a CDN could provide more control over response headers, retention and cache behavior. An application host could run dynamic routes. Pages uses the repository's existing publishing path and fits the file output, while limiting host-side policy and server logic.

## Consequences and review

Keep branch publication, Pages source, and DNS settings aligned. Check live serving separately from build and branch publication. Revisit for requirements such as configurable response headers, preview environments, or dynamic routing. See the [workflow](../../.github/workflows/deploy.yml), [CNAME](../../public/CNAME), and [deployment guide](../DEPLOYMENT.md).
