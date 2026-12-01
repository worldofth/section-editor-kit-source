# Phase 3 Review — session-011.md

**Task**: ds-3-review  
**Title**: Phase 3 review (field-types reference generator)  
**Date**: 2026-09-12  
**Type**: review-fix  
**Status**: passed

## Summary

Phase 3 delivered the engineering spine of the docs-site spec: a build-time generator that derives the field-types reference from the committed `section.schema.json`, plus a mechanism proof showing how a hand-authored Starlight page can include a generated fragment beneath its own prose. The code review recommended APPROVE; the human approved REQUEST_CHANGES to remediate all findings (both Low severity), and all template/config recommendations. The review-fix step applied full remediation with all validations green.

## Review Findings

The code review identified two Low findings (no Critical or High severity) and made observations on effective patterns and friction points across the phase.

### Low Severity Findings

**L1 — Base-property set derived by frequency heuristic, not pinned to explicit named contract (FIXED)**

The `deriveBaseProperties` function in `generate.mjs` computes the base set as "properties present in ≥90% of `oneOf` arms" plus a force-added `type` field. Today this returns exactly the prescribed eight schema property names (`adornment`, `description`, `handle`, `label`, `showWhen`, `triggersPreviewRefresh`, `type`, `validation`), but standing a heuristic in place of an explicit contract introduces a latent failure mode the freshness check cannot catch: a genuine config option appearing in ≥90% of arms could be wrongly subtracted from every options table. The review recommended pinning the derived set with a test asserting equality to the explicit expected set, so upstream schema changes that shift the frequency profile fail a unit test loudly rather than silently mis-subtracting.

**Review-fix disposition**: Added a new test in `docs-site/src/lib/field-reference/generate.test.ts` within the `describe('computeFragments — real committed schema', …)` block that asserts `[...deriveBaseProperties(schema)].sort()` deep-equals the explicit expected set (compared as sorted arrays to catch both missing and extra base properties). The existing 16 tests remain unchanged; this is purely additive (16 → 17). Validation: type-check 0 errors, vitest 17/17 pass including the new L1 test.

**L2 — Two intentionally-unlinked-but-routable demo pages accumulating as a consistency-sweep debt (FIXED, CARRIED FORWARD)**

The phase now carries two routable pages deliberately not wired into the sidebar: `docs-site/src/content/docs/reference/field-types/select.mdx` (the ds-3-2 include-mechanism proof) and `docs-site/src/content/docs/premium-badge-demo.mdx` (the ds-2-2 Premium tier-label demo). Both carry an in-page note naming themselves as deferred and unlinked. The finding correctly noted this is coherent for a spike but creates unowned debt whose disposition (promote/relocate/delete) belongs to the ds-9-1 consistency sweep. The human approved fixing by making the carry-forward explicit and tracked in the ds-9-1 task context, without prematurely deleting or relocating the pages (that would destroy the mechanism proof + demo).

**Review-fix disposition**: Recorded an explicit, greppable carry-forward block in `.context/praxis/specs/docs-site/project-plan.md` § "Phase 9" → task ds-9-1 (the prose location the ds-9-1 task-creation step will read). Added a "Carry-forward debt — intentionally-unlinked demo pages (ds-3-review finding L2)" block naming both pages by live path and stating the promote/relocate/delete decision owed for each. The two pages themselves were deliberately NOT touched; both live paths verified present on disk. The in-page callouts remain in place to guide future readers.

## Human Decisions

Three decision gates at the human-decision step:

**Decision 1 — Code findings: REQUEST_CHANGES (fix all)**  
The human elected to fix both Low findings entirely: L1 (pin the frequency-derived base set with an equality-assertion test) and L2 (make the unlinked-demo-page carry-forward explicit and tracked for ds-9-1). No findings deferred or skipped. Routing: REQUEST_CHANGES → review-fix applies remediation.

**Decision 2 — Lessons: APPROVE**  
The reviewer's lesson analysis was approved as-is: both prescribed lessons (`schema-generation-invariant` and `enumerate-then-reconcile-for-completeness-contracts`) were genuinely applied and effective; the three floated candidate patterns resolve as template/prose concerns or evaluator-catalogue matters, not new cross-spec lessons. No new lessons required, no weight changes, no summary rewrites. Routing: APPROVE → `lessons/index.yaml` untouched.

**Decision 3 — Template catalogue: APPROVE (all)**  
All four Section 3 recommendations approved, plus naming the Phase-2b include-render check as a reusable evaluator pattern:

1. **(med) `templates/generator/general.md` § schema-extraction guidance** — Add a caveat that `jq -r '.properties.type.const'` renders a missing/JSON-`null` const as the literal string `null`, and bare-`$ref` `oneOf` arms must be `$ref`-resolved before reading `type.const` (e.g. `jq '… | if has("$ref") then $defs[…] else . end'`).

2. **(med) `templates/evaluator/generative-artefact-pipeline-verification.md` § T0** — Add a note that tree checksums for untracked-committed-artefacts must be computed from a FIXED cwd/path basis (or content-only via `find … | sort | xargs cat | sha256sum`), because `sha256sum` embeds the filename in the digest; prefer `find -printf '%f\n'` over `ls` for `comm` sets (ANSI escapes → false set differences).

3. **(low) `templates/generator/general.md` § authoring MDX/content deliverables** — Author MDX/comment recipes as visible prose + fenced code samples, never same-syntax `{/* … */}` blocks (the embedded `*/` closes the outer comment early → mdx-jsx:unexpected-character build break).

4. **(med) `.context/praxis/config/commands.json`** — Register a `docs-type-check` validation token (`cd docs-site && npm run type-check`), now that ds-3-1 stood up the `astro check` script; future docs-site code tasks can gate type-check by default.

**Plus**: Named the Phase-2b include-render check as a standard reusable evaluator gate in `templates/evaluator/generative-artefact-pipeline-verification.md` (read the built HTML, prove both hand prose AND generated fragment render, prove the fragment is component-included not pasted, prove the do-not-edit comment is absent from render).

Routing: APPROVE ALL → review-fix applies all four template/config edits + the Phase-2b pattern naming.

## Remediation Applied

The review-fix step executed the full scope decided by the human (Decision 1–3) with all changes applied inline and all validations re-run green.

### Code Remediation (Decision 1)

| Finding | File | Change | Status |
|---------|------|--------|--------|
| L1 | `docs-site/src/lib/field-reference/generate.test.ts` | Added 1 new test asserting `deriveBaseProperties` equals the explicit 8-name set | Fixed |
| L2 | `.context/praxis/specs/docs-site/project-plan.md` | Added "Carry-forward debt" block in Phase 9 section naming both unlinked pages + decision owed | Fixed (carried) |

The L1 test is additive (16 → 17 total tests); no existing tests were altered. The L2 carry-forward is explicit and tracked in the ds-9-1 task context (the location the task-creation step will read).

### Template Catalogue Edits (Decision 3)

1. **`templates/generator/general.md`** — Added two guidance sections:
   - § schema-extraction caveat on `jq -r` null-artefact + bare-`$ref` resolution (Rec 1)
   - § authoring MDX/content deliverables on self-quoting comment pitfall (Rec 3)

2. **`templates/evaluator/generative-artefact-pipeline-verification.md`** — Added:
   - § T0 untracked-committed-artefact checksum ergonomics (Rec 2)
   - Standalone "Include-render verification (Phase-2b gate)" section after T5 describing the reusable pattern for artefact-inclusion spikes

3. **`.context/praxis/config/commands.json`** — Registered `docs-type-check` token (`cd docs-site && npm run type-check`) alongside existing `docs-build` and `docs-test` tokens (Rec 4). JSON re-validated; the token resolves correctly.

4. **`templates/composition-diagram.md`** — Synced to reflect the overlay's expanded applicability (now covers artefact-inclusion spikes; carries T0 checksum ergonomics note and the Phase-2b include-render gate).

### Lesson Changes (Decision 2)

None. `lessons/index.yaml` was not edited per the APPROVE decision.

### Validation Results

Re-ran the full docs-site gate set from `config/commands.json` after all edits (L1 touched `generate.test.ts`, so `npm test` was re-run):

| Gate | Command | Result |
|------|---------|--------|
| Type-check | `cd docs-site && npm run type-check` (`astro check`) | **PASS** — 0 errors, 0 warnings, 0 hints (11 files) |
| Test | `cd docs-site && npm test` (`vitest run`) | **PASS** — 17/17 across 2 files (was 16; +1 new L1 test) |
| Build | `cd docs-site && npm run build` | **PASS** — exit 0, 35 pages, "emitted 43 field-type fragment(s)"; the expected [WARN] [@astrojs/sitemap] line does not block |

All validations green; the phase is clean and ready to advance.

## Assumption Validation & Coordination Notes

**Assumption A1 ("Astro integration beats a prebuild script for the generator")**  
ds-3-1's documentation step advanced A1 from Assumed/Pending to Confirmed with grounded evidence: the integration hooked the real `astro:config:setup`, emitted 43 fragments cleanly on `astro build` without fighting the build, held byte-identical idempotence, and passed the freshness tripwire. This is direct, multi-facet evidence, so Confirmed is warranted.

**MDX-include-mechanism (settled in prose)**  
The spec's "What We Don't Know" section named the include-mechanism question; ds-3-2 settled it via component import of `.mdx` fragments. No dedicated Assumption Validation Log row was needed — this is settled-in-prose, not an AVL gap.

**Open coordination notes**  
None. A grep for `COORDINATION-NOTE (open)` across the spec's progress and task directories returned only prior confirmations of no open notes.

## Deferrals & Carry-Forward Debt

**L2 unlinked-demo-page disposition deferred to ds-9-1**  
Both pages (select.mdx and premium-badge-demo.mdx) are live, routable, and explicitly tracked in `project-plan.md` § Phase 9 with a note that ds-9-1's consistency sweep must decide promote/relocate/delete for each. The pages themselves are not touched; the mechanism proofs and demos remain intact for their intended purposes.

## Follow-On Tasks

None. All findings remediated; no new tasks generated by review-fix.

## Lessons Applied

No new lessons applied. Per Decision 2 (Lessons: APPROVE), the existing lesson recommendations are carried forward unchanged; no review-fix steps cited new lessons as influencing their approach.

## Generator-Pipeline Verification

The code review independently re-ran the full generator pipeline at review time (post-commit; no editing of committed artefacts):

- **Idempotence**: Re-running `npm run generate:field-reference` left `git diff | sha1sum` unchanged (empty working tree both before and after).
- **Freshness tripwire**: `node scripts/check-field-reference.mjs` exited 0 on a clean tree; perturbing a fragment exited 1 with a re-run message; the perturbation persisted (no auto-regen); restoring the fragment returned exit 0.
- **Completeness**: Inventory-independent `jq` enumeration of `oneOf` arms (resolving bare-`$ref`) yielded 43 distinct types, matching the emitted fragment set exactly (set-equal, zero symmetric difference).
- **Include render**: Built `dist/reference/field-types/select/index.html` carries both hand-authored intro prose and the generated table (all four rows); the fragment's do-not-edit JSX comment is absent from the render (component-included, not pasted).

All verifications passed; the phase's machinery is sound and its claims hold.

## Phase Closure

Phase 3 is complete and the phase boundary is crossed. `current_phase` advances to 3 (already set), and `next_task` becomes ds-4-1 (Phase 4, task 1 — Screenshot manifest schema + reproducible-recipe doc). ds-4-1's only dependency is ds-1-1 (Phase 1, task 1), which is passed.
