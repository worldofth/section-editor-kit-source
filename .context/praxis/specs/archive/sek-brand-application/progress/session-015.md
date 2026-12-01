# Progress Session 015 — sba-4-review: Phase 4 Review-Fix (Token Pipeline)

**Date**: 2026-07-11  
**Task**: sba-4-review (Phase 4 review-fix: token pipeline)  
**Status**: PASSED  
**Type**: review-fix

## Summary

The Phase 4 review (`reviews/phase-4-review.md`, recommendation APPROVE) surfaced three Low findings, no Critical/High/Medium. The human's three-gate verdict was: Decision 1 REQUEST_CHANGES — fix all (the three Lows); Decision 2 approved (promote `schema-generation-invariant` 2→3 with summary refinement); Decision 3 approved (T1 commands.json `check-tokens` key, T2 evaluator overlay template, T3 research-authoring caveat + generator exact-pin guidance). All items were applied inline. Critically, none of the three code fixes changes a regenerated token value — `generate:tokens` re-ran clean with zero drift to `tokens.json` / `tokens.generated.css`, so the maker sign-off surface does NOT re-open. Full validation passed green.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — sign-off prose misnames 8th unchanged token (`amber.10` cited, but it changed; the true 8th is `neutral.90`) | Low | Fixed | Prose corrected in `generator-result-1.md` (two spots: Files-changed line + Maker Sign-Off preamble) and the echo in `session-014.md`. The machine-checkable value-diff table was already correct; prose-only fix, no value change. |
| L2 — freshness test collapses exit-1 (stale) and exit-2 (contrast/computation failure) into one message | Low | Fixed | `scripts/generate-tokens.test.ts` now branches on `err.status`: exit 2 → "computation failed (contrast/MCU), regeneration won't fix it"; otherwise → "stale, run generate:tokens". Captured stderr appended to both messages. |
| L3 — MCU direct-file-path import couples to `0.4.0`'s internal layout | Low | Fixed | Added an `UPGRADE MARKER` comment block above `loadMcu()` in `scripts/generate-tokens.mjs`: re-verify the four submodule paths on any MCU bump, and retest a plain bare-specifier import first (the barrel defect may be fixed upstream). Comment-only — no runtime/value change. |

## Deferred Findings

None. All three findings in the "fix all" scope were addressed inline.

## Value-Change Check (maker sign-off re-open gate)

Per the phase-specific routing rule, no fix may alter regenerated hexes. After the L3 script comment change, `node scripts/generate-tokens.mjs` was re-run: `tokens.json` and `tokens.generated.css` were absent from `git status` (byte-clean, zero drift), and `npm run check:tokens` exited 0. No regenerated value changed; the earlier maker sign-off remains valid and is NOT re-opened.

## Lesson Changes Applied

- **`schema-generation-invariant`** promoted weight **2 → 3** in `lessons/index.yaml`, with the approved summary refinement generalising the pattern to "any script-generated committed artefact guarded by a freshness test (`generate:schema`, `generate:tokens`, …)", not only TS→JSON-schema surfaces. The detail file `lessons/schema-generation-invariant.md` was updated (two-step: detail first, then index): generalised the "What we learned" opener to a generator-agnostic framing, added a "Third successful application — sba-4-1" paragraph (the 2→3 promotion trigger — the discipline transferred to a second generator emitting a CSS artefact + brand-file write-back with no modification), broadened "When it applies" and "How to verify" to cover the token pipeline, and rewrote the "Validation" footer for weight 3.

## Template Catalogue Changes Applied

- **T1 (medium)** — Added `"check-schema": "npm run check:schema"` and `"check-tokens": "npm run check:tokens"` to the `validation` block of `.context/praxis/config/commands.json` (existing keys untouched). `check-schema` added alongside for symmetry per the report's option; `check-tokens` is the evidence-backed lead (Phase 4+ phase-exit gate that the review had to invoke verbatim). Follows the `cli-test` precedent.
- **T2 (low)** — Created `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`, a reusable evaluator **overlay** codifying the six-sub-phase Phase T shape from `sba-4-1`'s bespoke evaluator (T0 perturbation-sanction + checksum-bracket restore discipline, T1 idempotence, T2 inner-gate-fires-on-synthetic-violation, T3 freshness-tripwire + side-effect-free proof, T4 write-back/artefact-integrity structural diff, T5 scope containment). Generator-agnostic — parameterised on `GENERATOR_CMD` / `FRESHNESS_CMD` / `ARTEFACTS[]` / `SOURCE_OF_TRUTH` / `INNER_GATE` / `SCOPE_SET`. Composed on top of `evaluator/prompt.md` or `evaluator/prompt-markdown-only.md`; strictly additive to the base's Phase 1 + Phase 3.
- **T3 (low)** — (a) Added a **dependency-import smoke-test caveat** under the Documentation Review research category in `.frameworks/praxis/routes/create-spec/SKILL.md`: verify a pinned package resolves/imports under plain Node ESM (`node -e "import('<pkg>')…"`), not just that its API looks right — a bundler papers over a broken barrel that a `node scripts/*.mjs` pipeline does not (sba-4-1 / MCU reference). (b) Added an **exact-pin manifest string form** block to `.context/praxis/templates/generator/general.md`: when a task prescribes an exact devDependency pin, the requirement is a property of the manifest string, not the install command — use `--save-exact` (or hand-correct the manifest) and confirm the bare literal (`"0.4.0"`, no caret/tilde) with an `rg` check before completing (sba-4-1 iter-1 caret-range reference).
- **Composition diagram sync**: `templates/composition-diagram.md` was updated in the same pass. Added a full H3 subsection `` ### `evaluator/generative-artefact-pipeline-verification.md` `` under "Evaluator Templates" (what-it-contains / suited-for / examples / selection-guidance, contrasting it as an overlay vs the standalone prompts), added the matching one-line entry to the `## Template Reference` list, and softened the stale "Three evaluator templates are available" intro to reflect the actual count plus the overlay distinction. Verified internally consistent: all seven evaluator H3 subsections resolve to existing files, and the Template Reference list agrees with the per-category subsections.

## Validation

| Check | Result | Details |
|-------|--------|---------|
| `node scripts/generate-tokens.mjs` | PASS | exit 0; contrast gate 20/20; zero drift to committed artefacts |
| `npm run check:tokens` | PASS | exit 0 — "Tokens are up to date." |
| `npm run type-check` | PASS | exit 0 |
| `npm run lint` | PASS | exit 0 |
| Vitest (full) | PASS | 131 files / 2049 tests, 0 failures |
| `scripts/generate-tokens.test.ts` (scoped) | PASS | 1 passed (L2 change verified: happy path green) |

No pre-existing validation errors encountered. The lesson index YAML, commands.json, and the new template file are all well-formed.

## Recommend Re-Review

Per the standing rule, a phase re-review may confirm the remediation. All findings were Low and the fixes are surgical (prose, a test-message branch, a comment, and metadata/catalogue edits); no token value changed, so no maker re-sign-off is required. Phase 5 (`sba-5-1`, the retheme that consumes `src/styles/tokens.generated.css`) remains unblocked.

## Lessons Applied

- **`schema-generation-invariant`** (weight 2 → 3): promoted and generalised by human approval on the strength of the clean third application in sba-4-1 extending the pattern to a second generator. This session records the decision; the index + detail updates were applied by review-fix.

No new lessons were authored. No deprecations or merges.
