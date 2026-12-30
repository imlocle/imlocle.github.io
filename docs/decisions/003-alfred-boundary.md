# 003. Alfred backend separation

**Status** Implemented. Retrospective.

## Context

Alfred has two distinct responsibilities: presenting portfolio content in the browser and conducting authorized inference through cloud services.

## Decision

Keep the portfolio, verification widget, and HTTP adapter here. Keep provider secrets, Turnstile validation, admission, quotas, and inference in the separately maintained Alfred backend.

## Alternatives and trade-offs

A monorepo could coordinate API and UI changes in one PR while still deploying separately. Hosting inference with the frontend would require a server-capable hosting model. Separate repositories support independent releases and operational ownership, with compatibility work at the HTTP boundary.

## Consequences and review

Use local fixtures while developing the UI. Verify public request and response changes against the matching backend revision. Revisit if coordinated API changes routinely require coupled release work or ownership changes. See [integration](../ALFRED_INTEGRATION.md) and the [API adapter](../../src/utils/alfredApi.ts).
