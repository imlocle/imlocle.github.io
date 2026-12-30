# 004. Reviewed Alfred answers and optional generation

**Status** Implemented. Retrospective.

## Context

Many visitor questions can be answered from reviewed portfolio records. Custom questions can add value when the inference service is available.

## Decision

Ship reviewed answers in the HTML as native disclosures. Keep custom questions feature-gated and verified, with independent replies and clear attribution.

## Alternatives and trade-offs

A static-only assistant would reduce code and operational work but limit the available questions. Sending every question to the API would make routine answers depend on availability and admission. Native disclosures provide keyboard controls and no-script behavior with limited interaction complexity. Reviewed copy introduces editorial maintenance alongside the live integration.

## Consequences and review

Keep reviewed answers synchronized with public facts. Maintain separate labels for reviewed, generated, and backend-prepared answers. Revisit if visitors need materially different discovery patterns or if evidence shows that the custom form is no longer useful. See [reviewed data](../../src/data/alfredAnswers.ts), [native disclosures](../../src/components/feature/AlfredAnswers.tsx), and [integration](../ALFRED_INTEGRATION.md).
