# 001. Static generation with React hydration

**Status** Implemented. Retrospective.

## Context

Portfolio routes need to load directly and expose their published content and metadata in the HTML. Interactive controls benefit from shared React components.

## Decision

Use Vite to build browser assets and a Node render entry. Generate each route with the common page loader and hydrate that HTML in the browser. Keep legacy URL handling and canonical metadata in the shared route definitions.

## Alternatives and trade-offs

A client-only app would simplify build output but would defer content to JavaScript and require routing fallbacks for direct URLs. Request-time server rendering could support dynamic pages and per-request metadata, at the cost of a runtime service. Build-time rendering keeps hosting static and requires rerunning the build after content changes.

## Consequences and review

New pages need a loadable component and a corresponding route record. Server and browser output need compatible markup. Revisit if authenticated or request-specific content becomes central or if full-site builds become a measurable constraint. See [architecture](../ARCHITECTURE.md), [browser entry](../../src/main.tsx), and [prerendering](../../scripts/prerender.mjs).
