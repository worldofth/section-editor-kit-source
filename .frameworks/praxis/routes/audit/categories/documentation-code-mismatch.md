---
id: documentation-code-mismatch
title: Documentation-Code Mismatch
applicability: language-agnostic
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Documentation that claims to describe the current codebase but describes an earlier version. The finding is a provable mismatch between a documented claim and a concrete observable fact in the code — not a subjective judgement that the docs "could be better".

Four primary shapes:

**Version-skewed prose** — a README or setup guide that references removed features, renamed commands, or deprecated interfaces. Example: instructions that say `make up` when the project has migrated to `docker compose up`; API endpoint documentation referencing `/wp-json/v1/sections` when the route is now `/wp-json/wce/v1/sections`.

**Stale setup instructions** — step-by-step guides whose commands no longer work against the current codebase. Example: `npm install && npm run dev` when `npm run dev` has been removed from `package.json` (per the project's no-dev-harness policy).

**Removed-feature documentation** — docs that describe a UI panel, CLI flag, or API field that no longer exists in the codebase. The doc describes what was, not what is.

**Mismatched interface documentation** — inline code examples in docs files (or JSDoc `@example` blocks) that would fail if copy-pasted and executed against the current API. The function signature changed; the example did not.

The lesson `spec-assumption-verification` applies here: the same discipline that prevents baking stale assumptions into specs (verifying actual source rather than trusting memory or prior documentation) is the discipline a finder applies to evaluate whether a doc's claims hold against the live source.

## Deterministic pre-filter

none — documentation drift is a cross-corpus comparison; no single grep produces a useful candidate set. The finder reads documentation files alongside the code they describe and judges parity.

## Exemplar findings

- GOOD: `README.md:45` — the "Development" section instructs `npm run dev` to start the development server; `package.json` has no `dev` script (the project uses WordPress Docker for development, not a standalone dev server). The instruction is false.
- GOOD: `docs/api-reference.md:112` — the REST endpoint documented as `/wp-json/wce/v1/section` (singular); the router registers `/wp-json/wce/v1/sections` (plural). A caller following the docs receives a 404.
- BAD: Flagging a README that describes a feature as "planned" when the feature doesn't exist — documents that describe upcoming work are future-state documentation, not a mismatch with current state.
- BAD: Flagging conceptual or architectural documentation for not mentioning every implementation detail — high-level docs intentionally omit implementation specifics; the finding threshold is a provable false claim, not an omission.

## Prompt fragment

For each documentation file in scope, read it alongside the code it describes:

1. Identify concrete claims: command invocations, file paths, API routes, function signatures, UI element names. Each claim is a verifiable assertion about the current codebase.
2. For each claim, verify it against the live code: read the referenced file, run `rg -F` for the referenced symbol, or check `package.json` for the referenced script.
3. If the claim is false (the referenced command/route/file does not exist or has the wrong shape), output a finding citing the doc file:line, the false claim, and the evidence from the live code.
4. Scope: focus on documentation that claims to describe the current state. Skip sections explicitly marked as planned, future, or design notes.

Do NOT flag omissions unless the doc explicitly claims completeness. Do NOT speculate about what the doc "should" cover.

## Do NOT flag

- Don't flag README files or docs in vendored or generated directories — generated docs are not maintained by hand and drift is expected.
- Don't flag docs that explicitly mark themselves as "design notes", "spike", "ADR" (architecture decision record), or "draft" — these are not claiming to describe current state.
- Don't flag docs that describe upcoming planned work with a `status: planned` marker or equivalent — a planned-feature description is intentional future-state documentation.
- Don't flag high-level conceptual documentation for not matching every implementation detail — the finding threshold is a provable false claim (a command that doesn't run, a route that 404s), not an incompleteness finding.
- Don't flag changelog entries, commit-message excerpts, or release notes — these describe historical state by design.

## Lesson references

- `.context/praxis/lessons/spec-assumption-verification.md` — the lesson's discipline (verify actual source before baking assumptions into prompts or scenarios) maps directly onto the finder's evaluation method: read the live code to test each doc claim rather than trusting the doc's own framing
