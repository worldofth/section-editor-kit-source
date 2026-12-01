# Review Fix: ifm-review-full

## Scope (from human-decision)

| Decision | Verdict | Items in Scope |
|----------|---------|----------------|
| Decision 1 (code) | REQUEST_CHANGES | H1 FIX; M1 SKIP; M2 SKIP; M3 FIX; M4 FIX; L3 (escalated to in-scope Medium) FIX; L1 / L2 / L4 / L5 SKIP |
| Decision 2 (lessons) | both APPROVE | L-Weight-1 `live-user-reproductions-belong-to-agent-browser-not-playwright` 3 → 4; L-Weight-2 `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` 2 → 3 |
| Decision 3 (templates) | T1 / T2 / T3 APPROVE; T4 deferred | T1 dual-write retroactive sweep in `templates/review/full-spec-review.md`; T2 Playwright-vs-agent-browser gating sharpened in create-tasks SKILL; T3 live-regression closure verification sidebar in `templates/review/human-decision.md` |

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: Phase 7 review not in canonical `reviews/` | High | Fixed | Copied `tasks/ifm-7-review/handoffs/review-result-1.md` → `reviews/phase-7-review.md`. The canonical `reviews/` directory now contains phase-1 through phase-7 plus phase-7.5 and full-spec-review. Dual-write discipline (codified at Phase 7.5 close) now satisfied retroactively. |
| M3: spec.md A6 Current Status stale "(TS side)" | Medium | Fixed | `spec.md` A6 row Current Status: `Confirmed (TS side)` → `Confirmed`. Validated When extended to `Phase 1 (ifm-1-4) + Phase 3 (ifm-3-1, ifm-3-2) + Phase 5 (ifm-5-2)`. Validation Method / Outcome columns extended to name ifm-5-2's `WCEPro\Migrations\Runner` and the 16-case byte-identical parity. |
| M4: SectionDescent::setAtPath empty-path no-op test pin | Medium | Already Fixed (verified at HEAD) | `SectionDescentTest.php` is present at HEAD (committed at `c16c2634` as part of the Phase 7.5 review-fix commit) with three tests: `test_setAtPath_empty_path_is_a_noop_returning_data_unchanged`, `test_setAtPath_single_segment_path_is_a_noop`, and the positive-contrast `test_setAtPath_two_segment_path_writes_to_instance_entry`. `make test` confirms all three pass. The review report's claim that M4 remained unaddressed was authored against an earlier HEAD or missed the file; no new test needed. Surfaced rather than silently re-implementing. |
| L3 (escalated Medium): wrapper-shape detection collides with user-defined `values` / `lostValues` compound fields | Medium | Fixed | Implemented `$wceWrapper: true` sentinel-key disambiguation. See "L3 Disambiguation Approach" section below for the full rationale. Updates touch `src/main.tsx`, `src/components/HiddenInput.tsx`, `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (new `extractValuesAndLostValues` private helper factored once for 3 callsites), `src/components/HiddenInput.test.tsx`, and `src/lib/sectionsDataLayer.test.ts` (new regression test pinning three scenarios). |

## L3 Disambiguation Approach

**Chosen approach: `$wceWrapper` sentinel key (cleanest of the human-decision options).**

Rationale: the handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` (validated by ifm-1-1's `scripts/lint-handle-pattern.js` across 974 handles in 50 YAML files, plus the JSON schema's `handle` patternProperties) forbids `$` as the first character of any user-defined field handle. A `$`-prefixed sentinel is therefore guaranteed never to collide with a user field handle — INCLUDING a field handle literally named `values` or `lostValues` whose type is compound (tabs / repeater / children).

Why not structural disambiguation alone: the structural shape of the legacy wrapper (`{ values: object, lostValues: object }` with exactly 2 top-level keys) is FUNDAMENTALLY ambiguous when a user defines two top-level compound fields literally named `values` and `lostValues`. No structural test can disambiguate these two cases. The sentinel resolves the ambiguity unambiguously.

Backward compatibility: posts saved before the sentinel landed will not carry it. `main.tsx` and `RestController::extractValuesAndLostValues` apply the sentinel as the primary discriminator and fall back to the legacy structural detector (`!hasSentinel && exactly 2 keys named values+lostValues, both non-null non-array objects`) for those legacy posts. The fallback is narrow on purpose: it only catches the exact legacy emit shape; any user-flat record with extra keys or different key names flows to the flat path. The documented limitation (a user-defined two-compound-field `values + lostValues` legacy save would still misclassify) is the unavoidable cost of pre-sentinel post compatibility; once such a post is re-saved through HiddenInput.tsx, the sentinel takes over and the ambiguity is gone forever.

Cross-source application: the wrapper-shape detection appears in three places across two sources:
1. `src/main.tsx` — TS parser at editor mount time.
2. `src/components/HiddenInput.tsx` — TS serialiser at every state change (dev-mode prev-snapshot diff also needs to parse the prior shape).
3. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — PHP parser at three mass-migration callsites (preview / apply / apply-all).

All three sites updated. PHP factored into a private `extractValuesAndLostValues(array $data): array` helper per `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3 after this fix; 3 callsites within a single side).

Regression test: `src/lib/sectionsDataLayer.test.ts` — new test `sentinel disambiguates wrapper vs user-defined `values` + `lostValues` compound fields` pins three scenarios:
1. Sentinel-tagged wrapper round-trips: orphans survive reload, user-defined `values` and `lostValues` compound fields inside `parsed.values` are preserved correctly.
2. Legacy two-compound-field flat payload (no sentinel) — documents the structural-fallback limitation as a known cost.
3. Sentinel-tagged payload where the user has fields literally named `values` and `lostValues` INSIDE the wrapper — sentinel resolves unambiguously.

`src/components/HiddenInput.test.tsx` — existing wrapper-shape emission test updated to assert `$wceWrapper === true` is present.

The pre-existing legacy-`values`-named-field test (added in Phase 1) was left intact — it pins the complementary "user defines `values` PLUS another top-level field" scenario which the structural discriminator already rejected correctly (extra key breaks the 2-key requirement).

Schema re-emission: not required. The wrapper-shape contract is a runtime `_wce_data` payload shape, not a config schema. `npm run check:schema` confirms schemas are up to date.

## Deferred Findings (to follow-up.md, if authored)

None. No `follow-up.md` authored — the user did not approve authoring one and the SKIPPED items (M1, M2, L1, L2, L4, L5) were explicitly skipped, not deferred.

## Spec Amendments Applied

- `spec.md` line 64 (A6 row): see "M3" entry above. Verbatim before / after quoted in the entry.
- No `project-plan.md` amendments (M2 SKIPPED per user).
- No Phase 7.5 row added to `spec.md` Implementation Phases table (M1 SKIPPED per user).
- No `follow-up.md` authored.

## Lesson Changes Applied

- Promoted `live-user-reproductions-belong-to-agent-browser-not-playwright` from weight 3 to weight 4 — updated `.context/praxis/lessons/index.yaml`. Detail file `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` has no weight frontmatter; no change needed.
- Promoted `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` from weight 2 to weight 3 — updated `.context/praxis/lessons/index.yaml`. Detail file has no weight frontmatter; no change needed.

## Template Catalogue Changes Applied

- **T1** — `.context/praxis/templates/review/full-spec-review.md` § 5a (under "Previous Review Integration") now carries a "Dual-Write Retroactive Sweep" sub-step that walks `reviews/` against `tasks/index.yaml`'s `meta.phases` and surfaces any phase missing its canonical `reviews/phase-{N}-review.md`. Includes mechanical sweep example (`for phase in $(yq '.meta.phases[].phase' tasks/index.yaml); do test -f "reviews/phase-${phase}-review.md" || echo "MISSING: phase-${phase}-review.md"; done`).
- **T2** — `.frameworks/praxis/routes/create-tasks/SKILL.md` Playwright-vs-agent-browser gating section (which existed since Phase 7.5 close) updated to reflect the weight 3 → 4 promotion and to cite the ifm-review-full L1 second-application evidence. The decision rule (when agent-browser is the gate vs when Playwright is; when both apply split into two tasks) was already codified — only the weight reference was stale.
- **T3** — `.context/praxis/templates/review/human-decision.md` carries a new "Closure-Phase Sidebar: Live-Regression Closure Verification" section appended after the three Decisions. The sidebar applies when the review under decision is a closure-phase / full-spec review for a spec containing live-site reproduction work and names three explicit resolution paths (run live verification now and record outcome inline / waive with explicit rationale / BLOCK pending verification).
- T4 (deviation-budget appendix codification) — SKIPPED per Decision 3 verdict (reviewer-deferred).

Composition diagram sync: `.context/praxis/templates/composition-diagram.md` Review Template Selection subsection updated to describe both the new § 5a sub-step in `review/full-spec-review.md` (T1) and the new closure-phase sidebar in `review/human-decision.md` (T3). The Template Reference list at the bottom of the file already names both templates; no list additions needed (no new template files, only modifications to existing ones).

## Validation Results

| Gate | Result | Notes |
|------|--------|-------|
| `npm run type-check` | pass | exit 0, no output |
| `npm run lint` | pass | exit 0, no output |
| `npm run test -- --run` | pass | 123 test files, 1959 tests, 0 failed (was 1958 in the review baseline; +1 for the new sentinel-disambiguation test) |
| `make test` | pass | free: 406 tests, 1323 assertions; premium: 223 tests, 1187 assertions |
| `npm run lint:config` | pass | 10 components + 3 post-types, 0 failed |
| `npm run check:schema` | pass | schemas up to date |
| `npm run build:free` | pass | built in 2.74s |
| `npm run build:premium` | pass | built in 2.88s |

All gates green at HEAD. Per `test-failures-never-out-of-scope` (weight 5), no red gates at closure.

## Re-Review Recommendation

Re-review **not** recommended. The fixes were narrow and well-scoped: one file copy (H1), one row edit on `spec.md` (M3), no new test needed for M4 (already present at HEAD), and a five-file disambiguation fix (L3) backed by a comprehensive new Vitest regression test plus an existing PHPUnit test surface that already passes. The two lesson promotions and three template updates are mechanical edits that did not change any pipeline contracts.

Recommend the documentation step proceed directly to closure of `ifm-review-full` as `passed`.

## Discovery During Execution (surfaced rather than silently fixed)

- **M4 was already addressed at HEAD.** The review report claimed M4 (`SectionDescent::setAtPath` empty-path no-op test pin) remained unaddressed; runtime verification showed `SectionDescentTest.php` was committed at `c16c2634` as part of the Phase 7.5 review-fix with three tests pinning the no-op semantics exactly as the human-decision option-B remediation specified. Surfacing rather than re-implementing a redundant test.
- **PHP-side wrapper-shape detection needed L3 fix too.** The human-decision L3 generator scope named `src/main.tsx` lines 69–87 explicitly but did not name PHP. However, `RestController.php` has three callsites (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) applying the same purely-structural discriminator. If TS started writing sentinel-tagged wrappers without PHP recognising the sentinel, mass-migration writes would silently misclassify the new wrapper as flat (the sentinel `$wceWrapper` would become a top-level "extra" key, breaking the 2-key structural test, and the whole wrapper would be treated as `$values`). This is not new scope — it is the natural extension of the L3 fix because changing the TS serialiser without updating the PHP parser creates a cross-source contract regression. Applied the sentinel-first / structural-fallback discriminator at all three PHP callsites via a private helper. The cross-source contract (TS HiddenInput emits, TS main.tsx parses, PHP RestController parses) is now consistent end-to-end.
