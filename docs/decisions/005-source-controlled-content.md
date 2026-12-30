# 005. Source-controlled public content

**Status** Implemented. Retrospective.

## Context

Experience, project, and article data feeds multiple routes, cross-links, and search metadata. The repository also needs repeatable previews and reviewable changes.

## Decision

Maintain typed portfolio records and public assets in Git. Persist the Medium feed and cached artwork for rendering. Use the source records to assemble lists and story routes at build time.

## Alternatives and trade-offs

A CMS could help frequent editorial updates and multiple authors but would add service configuration and integration work. Querying the Medium feed at runtime would improve freshness at the cost of an external dependency during page use. Git records make content changes reviewable and require a build and release for publication.

## Consequences and review

Preserve stable IDs, review public assets, and coordinate feed refresh with publication. Revisit if editorial volume, frequency, or contributors make the Git workflow a demonstrated burden. See [content sources](../../src/data), [Medium importer](../../scripts/fetchMediumPosts.mjs), and [content maintenance](../CONTENT_MANAGEMENT.md).
