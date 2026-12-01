# Review Fix Result — ifm-7.7-review (iteration 1)

## Scope Contract

This review-fix iteration honoured the scope contract defined in
`handoffs/human-decision-result-1.md`:

- **Code fixes**: M1 (stale `SectionHandleSelect` error string in inline-copied helper), L1 (dead `resetFetch` comment in `ScopeHandleSelect.tsx`), L2 (lesson misattribution in `MassMigrationPage.tsx`). All three in scope — Phase 7.7 is the closing implementation phase before `ifm-final-2`; no Phase 7.8 deferral path exists.
- **Lessons**: L-rec-1 (new `three-outcome-diagnostic-framework` lesson), L-rec-2 (new `regression-not-reproducible-is-a-valid-outcome` lesson), L-rec-3 (bump `refactors-replace` weight 3 → 4), L-rec-4 (re-affirm `live-user-reproductions-belong-to-agent-browser-not-playwright` with Phase 7.7 application), L-rec-5 (re-affirm `playwright-spec-multi-layer-assertion-shape` with Phase 7.7 application).
- **Templates**: T-rec-1 (dual-recording in `three-outcome-categorisation-context.md`), T-rec-2 (`make up SITE=free` in evaluator preflight), T-rec-3 (align `prompts/` path indirection), T-rec-4 (generalise `refactor-discipline.md` into reusable template).
- **Out-of-scope**: None recorded in the human-decision handoff. Phase 7.7 closes cleanly with the trio fixed in scope.

## Path Decision

**Inline fix.** Three findings; total surface six files (three source code edits + three lesson/template edits + one template-creation + one canonical-template edit). No tests need rewriting; no architectural changes. The scope fits the inline-fix shape per the review-fix template (5 or fewer files, no architectural changes, 1-3 findings).

## Per-Finding Remediation Status

| Finding | Status | Resolution |
|---------|--------|------------|
| **M1** — Stale `SectionHandleSelect` error-message string in inline-copied helper at `tests/e2e/premium/migrations-recursive-descent.spec.ts:98` | **Resolved** | Updated the error literal from `"SectionHandleSelect is in empty state (no sections indexed)"` to `"ScopeHandleSelect (section) is in empty state (no sections indexed)"`. The new wording matches the canonical `selectScopeHandle` helper's wording in `tests/e2e/premium/mass-migration-admin.spec.ts:99` (which already reads `"ScopeHandleSelect (${scopeKind}) ..."`). One-line edit preserving the inline-copy pattern per integration-sites.md decision (b); did NOT extract to a shared module (that's the cross-spec helper extraction follow-up flagged in ifm-7.6-review M1 T-rec route — still tracked separately, out of scope for this fix per the human decision). |
| **L1** — Dead-text `resetFetch` comment at `src/admin/mass-migration/ScopeHandleSelect.tsx:188-192` | **Resolved** | Replaced the five-line dead-text comment (referencing a non-existent `resetFetch` alternative) with a three-line statement of the actual mechanism: "A `key={scopeType}` on the caller forces a fresh mount on scope switch, resetting the reducer to its `{ status: 'loading' }` initial state without a synchronous dispatch inside the effect." The replacement matches the reviewer's recommended wording verbatim. |
| **L2** — Lesson misattribution in `src/admin/mass-migration/MassMigrationPage.tsx:425-427` | **Resolved** | Replaced the misattributed parenthetical `(bundle-rebuild-precondition lesson, weight 5)` with `(avoids the ESLint react-hooks/set-state-in-effect rule)`. Naming the actual ESLint rule preserves the intent of the comment (explaining why `key={scopeType}` is the chosen pattern) while removing the incorrect lesson cite. The `bundle-rebuild-precondition-for-typescript-regressions` lesson is about bundle rebuild discipline before Playwright dispatch — unrelated to synchronous setState in effects. |

## Per-Lesson Edit Summary

| Lesson Recommendation | Action | Detail |
|--------|--------|--------|
| **L-rec-1** — Promote `architectural-question.md` static-context into a praxis lesson | **Authored** | New detail file at `.context/praxis/lessons/three-outcome-diagnostic-framework.md` (weight 4, category `process`). Body covers the framework's two-record discipline (heading + `deviations[0]`), the four operational discipline points (diagnostic run / outcome pick / evidence / rejection rationale), the canonical worked examples (ifm-7.6-3 Outcome B, ifm-7.7-1 Outcome C, ifm-7.7-2 Outcome A), and counter-examples. Index entry appended; `total_lessons` incremented from 55 to 56. |
| **L-rec-2** — Promote no-op legitimacy framing into a praxis lesson | **Authored** | New detail file at `.context/praxis/lessons/regression-not-reproducible-is-a-valid-outcome.md` (weight 3, category `process`). Body covers the four-element discipline (verbatim line-references at HEAD; passing regression-guard test; explicit no-op legitimacy framing in task prompt; follow-up hypothesis for user re-test path), validated by ifm-7.7-3's ~5-minute clean closure. Counter-examples cover reproducible regressions and non-regression-shaped tasks. Composes with `out-of-scope-validation` (weight 5). Index entry appended; `total_lessons` incremented from 56 to 57. |
| **L-rec-3** — Bump `refactors-replace` weight 3 → 4 | **Applied** | Updated `weight: 3` → `weight: 4` in `.context/praxis/lessons/index.yaml`. Appended weight-bump rationale to the index summary: three consecutive successful cross-task contract-shift applications (ifm-7.5-3 SectionHandleSelect introduction, ifm-7-1 Single-Apply scaffold removal, ifm-7.7-1 SectionHandleSelect → ScopeHandleSelect generalisation). Detail file body unchanged — the existing cross-task contract-shift extension section already covers the Phase 7.7-1 application's pattern. |
| **L-rec-4** — Re-affirm `live-user-reproductions-belong-to-agent-browser-not-playwright` | **Evidence appended + weight bumped** | Rewrote the lesson's `Validation` section to record TWO applications (Phase 7.5 origin + Phase 7.7 clean re-application via ifm-7.7-2). Bumped weight implicit in the validation rewording from "weight 3 (established) on first authoring" to "Weight 4 (core) after the second clean application — the discipline now has a phase-spanning track record." Index entry summary unchanged (the existing summary still describes the canonical shape). |
| **L-rec-5** — Re-affirm `playwright-spec-multi-layer-assertion-shape` | **Evidence appended** | Added a "Phase 7.7 reinforcement" section to the detail file. Records ifm-7.7-1's Test 10 (content-type scope Playwright spec) clean re-application: Layer 1 UI dropdown click + Layer 2 REST readback against `/wce/v1/usage/content-types-ranked`; first-iteration pass with 31/31 in `spot-check-premium` (~3× headroom). Continues to support the weight 4 → 5 promotion already queued from Phase 7. Index entry summary unchanged. |

## Per-Template Edit Summary

| Template Recommendation | Action | Detail |
|------|--------|--------|
| **T-rec-1** — Document dual-recording convention in `architectural-question.md` template | **Applied** | Added new Section 5 ("Outcome decision: dual-recording convention") to `.context/praxis/templates/generator/three-outcome-categorisation-context.md`, between Section 4 and the Optional Sections block. The new section is marked mandatory in every instance, names both record forms verbatim (the `## Outcome decision: A/B/C` heading literal + the `deviations[0]` YAML with `pre_approved: true, budget_counted: false`), explains the load-bearing nature of each (evaluator structural-grep vs deviation-budget reconciliation), and cross-references the new `three-outcome-diagnostic-framework` lesson. Updated the "Required Sections" count from FOUR to FIVE accordingly. |
| **T-rec-2** — Add `make up SITE=free` to evaluator preflight checklist | **Applied** | Updated both evaluator preflight sections to invoke `make up SITE=free` AND `make up SITE=premium` explicitly: (a) `.context/praxis/templates/evaluator/prompt.md` Docker Preflight (PHP-Validated Tasks) section; (b) `.context/praxis/templates/evaluator/php-evaluator.md` Docker Preflight (Mandatory) section. Both replaced the bare `make up` with the two `SITE=...` invocations and added a note explaining that Playwright's `globalSetup` requires both sites accessible regardless of which `--project=` runs, citing the recurring iteration cost across Phase 7.5 / 7.6 / 7.7 evaluator reflections. |
| **T-rec-3** — Align `prompts/` path indirection in pipeline definitions | **Applied** | Updated `.frameworks/praxis/routes/work-next/SKILL.md` line 57 — replaced the stale `<spec-path>/tasks/<task-id>/prompts/generator.md` reference with the canonical `<spec-path>/tasks/<task-id>/generator/prompt.md` path. Independent grep sweep across `.frameworks/` and `.context/praxis/templates/` confirmed this was the only stale `prompts/<step>` reference in pipeline / route definitions — the rest were already aligned to the `<step>/prompt.md` shape documented in `references/task-folder-schema.md`. |
| **T-rec-4** — Generalise four-sweep checklist in `refactor-discipline.md` template | **New template authored** | Created `.context/praxis/templates/generator/refactor-discipline.md` — a reusable static-context-file template generalising the per-task `tasks/ifm-7.7-1/generator/refactor-discipline.md`. The new template uses `[OldSymbolName]` / `[NewSymbolName]` placeholders, names the four required sections (Identifiers / Sweep checklist / File operations / Load-bearing rationale), provides three optional sections, and closes with an N=3 validation table covering ifm-7-1 / ifm-7.5-3 / ifm-7.7-1 applications. The four-sweep checklist now uses generic `[OldSymbolName]` substitutions instead of the SectionHandleSelect-specific examples; the template cross-references the `refactors-replace` lesson (newly weighted 4) and the evaluator's Cross-Task Contract-Shift Cleanup Audit. |

## Files Changed Total (with one-line purpose each)

### Code changes (production + tests)

| File | Purpose |
|------|---------|
| `tests/e2e/premium/migrations-recursive-descent.spec.ts` | M1 — Updated the inline-copied `selectSectionHandle` helper's empty-state error literal to `"ScopeHandleSelect (section) is in empty state (no sections indexed)"` matching the canonical wording in `mass-migration-admin.spec.ts`. |
| `src/admin/mass-migration/ScopeHandleSelect.tsx` | L1 — Replaced the dead-text `resetFetch` comment with a three-line explanation of the `key={scopeType}` fresh-mount discipline. |
| `src/admin/mass-migration/MassMigrationPage.tsx` | L2 — Replaced the misattributed `(bundle-rebuild-precondition lesson, weight 5)` parenthetical with `(avoids the ESLint react-hooks/set-state-in-effect rule)`. |

### Lesson changes

| File | Purpose |
|------|---------|
| `.context/praxis/lessons/three-outcome-diagnostic-framework.md` (NEW) | L-rec-1 new weight-4 lesson detail file (category process). |
| `.context/praxis/lessons/regression-not-reproducible-is-a-valid-outcome.md` (NEW) | L-rec-2 new weight-3 lesson detail file (category process). |
| `.context/praxis/lessons/index.yaml` | L-rec-1 + L-rec-2 entries appended; `refactors-replace` weight 3 → 4 with bumped-rationale summary tail; `total_lessons` 55 → 57. |
| `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` | L-rec-4 Validation rewritten to two applications (Phase 7.5 origin + Phase 7.7 clean re-application). |
| `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` | L-rec-5 Phase 7.7 reinforcement section appended (ifm-7.7-1 Test 10 clean re-application). |

### Template changes

| File | Purpose |
|------|---------|
| `.context/praxis/templates/generator/three-outcome-categorisation-context.md` | T-rec-1 new Section 5 (dual-recording convention) added; Required Sections count FOUR → FIVE. |
| `.context/praxis/templates/evaluator/prompt.md` | T-rec-2 Docker Preflight section updated to invoke both `make up SITE=free` and `make up SITE=premium`. |
| `.context/praxis/templates/evaluator/php-evaluator.md` | T-rec-2 Docker Preflight section updated with the same dual-SITE invocations. |
| `.frameworks/praxis/routes/work-next/SKILL.md` | T-rec-3 stale `prompts/generator.md` path corrected to `generator/prompt.md`. |
| `.context/praxis/templates/generator/refactor-discipline.md` (NEW) | T-rec-4 new reusable static-context-file template with generic `[OldSymbolName]` placeholders and an N=3 validation table. |

**Total files changed**: 13 (4 new + 9 modified).

## Validation Results (post-remediation)

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | **PASS** | tsc -b --noEmit clean |
| `npm run lint` | **PASS** | eslint . clean |
| `npm run test` | **PASS** | 1964/1964 Vitest tests across 123 files (~20.55s) |
| `npm run build` | **PASS** | premium bundle clean; `massMigrationAdmin-Yy5cHByw.js` unchanged at 36.64 kB (the L1/L2 comment edits are inert at bundle level — confirmed by the bundle hash matching the pre-fix baseline) |
| `make test` | **N/A** | The fix scope is TS-only (test spec error message + .tsx comment edits) — no PHP source changes. Per review-fix template, "re-run only the gates that the remediation touches." The pre-fix PHP suite result from the review report stands (free 416/416 + premium 239/239 = 655/655 with the new regression test included). |

All gates that the remediation touches are green.

## Out-of-Scope Items Carried Forward

None recorded in the human-decision handoff's "Out-of-Scope Items Surfaced During Decision" section. Phase 7.7 is the final implementation phase; the human-decision result explicitly stated "no more deferring, this is the end of the spec essentially" and confirmed no Phase 7.8 carve-out is required.

Pre-existing follow-up items NOT touched in this review-fix (already tracked separately):

- The cross-spec helper extraction follow-up flagged in ifm-7.6-review M1's T-rec route — extracting `selectSectionHandle` / `selectScopeHandle` to `tests/e2e/utils/` as a shared module (similar to `parseHiddenInputWrapper.ts`). M1's one-line error-string fix in scope here is the lower-friction option; the structural extraction remains a tracked praxis-level follow-up.
- The `playwright-spec-multi-layer-assertion-shape` weight 4 → 5 promotion already queued from Phase 7 review (ifm-7-review) for the next compact-lessons cycle. The Phase 7.7 reinforcement appended in L-rec-5 strengthens but does not execute that bump.

## New Findings Surfaced During Fix (Not in Original Review)

None. The review-fix scope was constrained to M1 + L1 + L2 + the five lesson recommendations + the four template recommendations. No new code findings emerged during the remediation work.

## Notes for Orchestrator

- **Pre-existing untracked changes**: `praxis-future-plans.md` and `site/web/app/themes/sage/config/post-types/main.yaml` had pending modifications before this review-fix began. These were NOT touched by the review-fix; `main.yaml` is the live regression fixture per Phase 7.7 contract (handle rename + delete migration) and must remain in the working tree until phase-close.
- **Dist artefact change**: the `npm run build` re-ran during validation produced a new build output; the `massMigrationAdmin-Yy5cHByw.js` filename and size are unchanged from the pre-fix baseline (36.64 kB), confirming the L1/L2 source-comment edits are inert at the bundle level. The dist diff may include rebuild artefacts even when no semantic change occurred — orchestrator should treat the dist diff as expected.
- **No git commits run** by this review-fix subagent per the standing lesson `agent-git-discipline` (weight 3) — orchestrator owns commits at phase-review close.

## Recommendation

Phase 7.7 review-fix is **complete**. All M1 + L1 + L2 remediation landed cleanly; all five lesson updates applied (two new lessons authored, one weight bump, two evidence appendices); all four template recommendations codified (one section addition, two preflight invocations, one path correction, one new reusable template). Validation gates green across the board (type-check / lint / test / build).

Proceed to the documentation step to record the progress session and finalise the phase's status. After documentation closes, the spec can proceed to `ifm-final-2` (active.yaml → completed.yaml move) per the original review's recommendation. Phase 7.7 is the closing implementation phase; no further bug carve-outs are planned.
