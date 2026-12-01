# Phase 1 Review — Marketing Site (Self-Contained Skeleton)

**Session 6** — 2026-09-30  
**Task**: ms-1-review — Phase 1 review (self-contained skeleton)  
**Status**: passed  
**Review type**: phase-review  
**Human decision**: REQUEST_CHANGES — "fix all" (M1 + L1 fixed)

## Summary

Phase 1 (ms-1-1 through ms-1-5) completed review with an APPROVE recommendation from the reviewer. The human elected to fix all findings immediately rather than defer the forward-looking M1 to Phase 2 task authoring. The review-fix step applied both code-level remediation and approved template catalogue updates, achieving clean validation gates (24 tests pass, type-check clean, build successful). The phase now closes with the widened brand gate confirmed functional and the placeholder-host deduplication complete.

## Review Findings and Outcomes

The review identified three findings — one Critical, one Medium (forward-looking), and one Low (cosmetic) — across the five Phase 1 implementation tasks.

**M1 (Medium, forward-looking)**: The voice gate scans only `src/pages` and `src/content`, which leaves brand-facing prose in `src/components/` and `src/layouts/` vulnerable to em-dash and banned-term gate escape. The finding was initially deferred to Phase 2 task authoring (where components would be authored), but the human decision chose to widen the scan roots immediately. The review-fix step widened the gate to include `src/components` and `src/layouts` (each degrading gracefully via the existing `existsSync` guard), achieving gate-green on the extended tree. As an unforeseeable consequence, the existing `src/layouts/BaseLayout.astro` was brought under scan for the first time and revealed two literal U+2014 em dashes in code comments (lines 20 and 46). Per the `test-failures-never-out-of-scope` lesson (weight 5) and the human decision to keep the gate green, both were reworded to `;` and `:` respectively, preserving meaning without violating the brand discipline. The combined-tree test now explicitly names all four scan roots and documents why the expansion was necessary.

**L1 (Low, cosmetic)**: The placeholder literal `'https://example.invalid'` appeared in both `astro.config.mjs` (`site`) and `src/config/urls.ts` (`siteUrl`). The human decision required deduplication, and the review-fix step extracted the literal into a new env-free, framework-free module `src/config/placeholder-hosts.ts`, leaving the env-read context-splits (`process.env` in config vs `import.meta.env` in vite) at each site with documented inline comments. A post-fix grep confirmed the literal now appears exactly once. This deduplication was clean and required no fallback documentation.

**Appendices**: A2 (Fonts self-hosting) and Appendix B (self-containment contract) both read MET in the review; no changes were needed.

## Human Decisions

Three decision gates were presented to the human:

**Decision 1 — Code Findings**: REQUEST_CHANGES "fix all". The reviewer recommended APPROVE (no Critical/High), but the human opted to remediate M1 + L1 immediately. Both were fixed in code; validation confirms gates remain green. No findings remain unresolved.

**Decision 2 — Lessons**: Approved the reviewer's "no new lessons, no weight changes, no deprecations/merges" disposition. The reviewer verified that all prescribed lessons (schema-generation-invariant, test-failures-never-out-of-scope, enumerate-then-reconcile) were applied and code-confirmed across the Phase 1 tasks. No lesson-index edits were needed.

**Decision 3 — Template Catalogue**: Approved both recommendations:
- **Rec 1 (medium)**: Promote the recurring "empty `context[]` + annotated runtime-read list; mirror the sibling skeleton; verify version-critical identifiers against installed source" shape into a named, referenceable `Mode-B: self-contained astro/config/test brief` subsection under "Verifying framework specifics" in `.context/praxis/templates/generator/general.md`. The template now cross-references the existing "Self-Contained Prompt with Runtime-Read List" section and the docs-site check-module worked example, cites marketing-site Phase 1 as origin (5/5 tasks used this pattern), and includes composition-diagram update instructions.
- **Rec 2 (low)**: Add a one-line note to `.context/praxis/templates/evaluator/prompt.md` § "Isolated Sub-Package Phase Profile": when a phase's test files are authored by a *later* task in the same phase, predecessor tasks must classify the empty/red Vitest suite as `not-yet-authored` (neither a regression nor an in-scope fix). This note cites the ms-1-review discovery (3 of 5 Phase 1 tasks reasoned to this independently, ms-1-3 carried the marker in its index `lessons: []` field).

## Remediation Applied

### M1 — Widened Brand Gate

**File**: `marketing-site/src/lib/__checks__/no-emdash.test.ts`

Added two new scan roots (`COMPONENTS_DIR`, `LAYOUTS_DIR`) alongside the existing `PAGES_DIR` and `CONTENT_DIR`, each degrading gracefully via the existing `existsSync` guard. Both are folded into the combined `allFiles` array, so both the em-dash gate and every per-term pass of the banned-term gate (which reads from `voice.yaml`'s 19-term list) now scan all four roots. The combined-tree test name and surrounding rationale comments were updated to name all four roots and document the M1 finding that prompted the expansion (components/layouts carry brand-facing prose rendered to visitors).

**Consequential in-scope fix**: Adding `src/layouts` to the scan immediately brought `marketing-site/src/layouts/BaseLayout.astro` under scrutiny for the first time, revealing two literal U+2014 em dashes in code comments (lines 20 and 46). The human decision explicitly required the gate to "stay green" after widening. Per the `test-failures-never-out-of-scope` lesson (reinforced in ms-1-5's session notes as a weight-5 anchor), this is not a re-review finding but an in-scope fix: both comment glyphs were reworded to `;` and `:` respectively, preserving comment meaning without violating brand discipline. The gate's `CONTENT_EXTENSIONS` comment now documents that comments in scanned trees must stay em-dash-free. The verbose Vitest run confirms `carries no em dash: layouts/BaseLayout.astro` now passes, and a pre-check grep on `src/layouts` confirmed zero banned terms and only those two em dashes.

### L1 — Deduplicated Placeholder Host

**Files changed**:
- **New**: `marketing-site/src/config/placeholder-hosts.ts` — env-free, framework-free constant module:
  ```typescript
  export const PLACEHOLDER_SITE_URL = 'https://example.invalid';
  ```
- **Modified**: `marketing-site/src/config/urls.ts` — imports and uses `PLACEHOLDER_SITE_URL` for `siteUrl`
- **Modified**: `marketing-site/astro.config.mjs` — imports and uses `PLACEHOLDER_SITE_URL` for `site`; inline comments document the `process.env` vs `import.meta.env` context split at each site

The deduplication was clean because only the **fallback string literal** was duplicated, not the env-read machinery itself. Each site's env-read context (`process.env` in Node config vs `import.meta.env` in Vite) is preserved and now documented. Placing the literal in a new minimal module (rather than re-exporting from `urls.ts`) avoids dragging `import.meta.env` references into the `.mjs` config context. Post-fix grep confirmed the literal `'https://example.invalid'` appears exactly once; the three subdomained placeholders in `urls.ts` (`docs.example.invalid`, `wordpress-org.example.invalid`, `freemium.example.invalid`) remain inline (minimal scope).

### Template Catalogue Updates

**Rec 1 (medium)** — `.context/praxis/templates/generator/general.md`:  
Added a new named subsection **`### Mode-B: self-contained astro/config/test brief`** directly under the "Verifying framework specifics" paragraph within § "How to Work". The subsection captures the three-leg pattern the recommendation identified (empty `context[]` + annotated runtime-read list; mirror the sibling skeleton adapt, don't re-derive; verify version-critical identifiers against installed source). It cross-references the existing "Self-Contained Prompt with Runtime-Read List" section and the docs-site check-module worked example (named as the narrower `.ts`/`.mjs`-guard specialisation), cites marketing-site Phase 1 as origin (all 5 tasks used this shape), and carries standard composition-diagram update instructions to align with the file's existing structure.

**Rec 2 (low)** — `.context/praxis/templates/evaluator/prompt.md`:  
Added a one-line note (**"Later-authored test suites read as `not-yet-authored`."**) within § "Isolated Sub-Package Phase Profile" to document that when a phase's test files are authored by a *later* task in the same phase, predecessor tasks must classify the empty/red Vitest suite as `not-yet-authored` — neither a regression nor an in-scope fix. This note cites ms-1-review Section 3 Rec 2 as its source.

## Lesson Application

No new lesson changes. Decision 2 ratified the reviewer's "no new lessons, no weight changes, no deprecations/merges" disposition. The prescribed lessons across the phase (schema-generation-invariant, test-failures-never-out-of-scope, enumerate-then-reconcile-for-completeness-contracts, handoff-runtime-read, verify-framework-specifics-against-installed-source, spec-assumption-verification) were confirmed applied in the individual task sessions and remain stable in the lessons index.

The `test-failures-never-out-of-scope` lesson (weight 5) was specifically cited as load-bearing for the decision to fix the two comment em dashes in BaseLayout.astro rather than treating them as a separate finding.

## Validation Results

All gates pass with clean validation at HEAD (c06640db post-review-fix):

| Check | Command | Result |
|-------|---------|--------|
| Type-check | `cd marketing-site && npm run type-check` | PASS — 0 errors, 0 warnings, 0 hints (10 files). TS import of `.ts` module from `.mjs` config resolves cleanly. |
| Build | `cd marketing-site && npm run build` | PASS — exit 0, 1 page, 3 self-hosted `.woff2`. No change to font wiring or token layer. |
| Test | `cd marketing-site && npm run test` | PASS — 2 files, 24 tests. `layouts/BaseLayout.astro` now listed as a passing em-dash gate case. All 19 banned terms remain in scope (one per iteration). |

Self-containment appendix and fonts self-hosting appendix were **not** re-verified because no fix touched font wiring or the token layer. The only source changes under `marketing-site/src` are the test-file root additions, the two comment rewrites in BaseLayout.astro, and the new placeholder-hosts.ts constant module — none alter `dist/` output surface or cross-tree imports.

## Assumption Validation Log Audit

The spec carries six Assumption Validation Log rows (A1–A6). The review and review-fix step touched the following:

- **A2 (Fonts self-hosting, astro@7.x)**: Review re-verified fonts are self-hosted cleanly; status was already Confirmed within-phase (ms-1-3). No change.
- **A3 (Widened banned-word gate does not over-trigger)**: Review confirmed the gate is structurally sound and non-vacuous (mutation self-test proves it fires on violations). The review-fix widening to include `src/layouts` brought the existing BaseLayout.astro under scan and revealed two em-dash violations (both in comments, both now fixed). This is evidence of the gate's correctness, not an over-trigger. Status remains Pending pending Phase 3+ real content volume and the Phase 4 editorial pass.
- **A4 (Token internalization is fidelity-safe)**: Review confirmed the copied `tokens.generated.css` is byte-identical to source and builds correctly. Status remains Pending pending drift-detection across maintenance cycles.

No coordination notes were open; none to disposition.

## Files Changed (Audit Trail)

| File | Change | Session |
|------|--------|---------|
| `marketing-site/src/lib/__checks__/no-emdash.test.ts` | M1: widened gate to scan `src/components` + `src/layouts` (graceful degrade); updated test name + rationale comments | review-fix |
| `marketing-site/src/layouts/BaseLayout.astro` | M1 consequence: reworded two comment em dashes (`—` U+2014 → `;` + `:`) | review-fix |
| `marketing-site/src/config/placeholder-hosts.ts` | L1: NEW shared constant module holding `PLACEHOLDER_SITE_URL` | review-fix |
| `marketing-site/src/config/urls.ts` | L1: import + use `PLACEHOLDER_SITE_URL` for fallback; documented env-read context | review-fix |
| `marketing-site/astro.config.mjs` | L1: import + use `PLACEHOLDER_SITE_URL` for fallback; documented env-read context | review-fix |
| `.context/praxis/templates/generator/general.md` | Rec 1: added `### Mode-B: self-contained astro/config/test brief` subsection | review-fix |
| `.context/praxis/templates/evaluator/prompt.md` | Rec 2: added one-line `not-yet-authored` note in Phase Profile | review-fix |

## Next Action

Phase 1 closes with this review task passing. The next task is ms-2-1 (Phase 2, "Lift the 5 elements + wire the icon sprite"), which depends only on ms-1-4 (BaseLayout.astro, already passed). Phase 2 will exercise the expanded brand gate and the updated placeholder-host wiring as foundational infrastructure.

---
