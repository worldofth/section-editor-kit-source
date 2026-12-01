# Session 031 — ifm-review-full review-fix

**Timestamp**: 2026-05-19T14:45:00Z
**Task**: `ifm-review-full` (Full-spec review)
**Type**: `review-fix`
**Status**: passed

## Scope

Executed the human-decision-approved review-fix scope for the full-spec review of `inactive-fields-and-migrations`. Decision 1 was REQUEST_CHANGES with selective scope (H1, M3, M4, L3-escalated, with M1 / M2 / L1 / L2 / L4 / L5 SKIPPED per user). Decision 2 (both lesson weight promotions) and Decision 3 (T1 / T2 / T3 template catalogue updates; T4 reviewer-deferred) approved.

## What was fixed

### Code findings

**H1 — Phase 7 canonical review propagation (dual-write retroactive)**
Copied `tasks/ifm-7-review/handoffs/review-result-1.md` to `reviews/phase-7-review.md`. The canonical `reviews/` directory now lists `phase-1` through `phase-7` plus `phase-7.5` and `full-spec-review`. The dual-write discipline codified at Phase 7.5 close is now satisfied retroactively for Phase 7.

**M3 — spec.md A6 row Current Status stale "(TS side)" parenthetical**
Updated `spec.md` line 64 (A6 row):
- Current Status: `Confirmed (TS side)` → `Confirmed`.
- Validated When: extended to cite `Phase 1 (ifm-1-4) + Phase 3 (ifm-3-1, ifm-3-2) + Phase 5 (ifm-5-2)`.
- Validation Method + Outcome columns: extended to name Phase 5 (ifm-5-2)'s `WCEPro\Migrations\Runner` and the 16-case fixture-driven byte-identical parity via `assertSame`.

**M4 — `SectionDescent::setAtPath` empty-path no-op semantics test pin**
Verified at HEAD that `SectionDescentTest.php` ALREADY exists (committed as part of the Phase 7.5 review fix at `c16c2634`) and carries three tests that pin the documented no-op semantics: `test_setAtPath_empty_path_is_a_noop_returning_data_unchanged`, `test_setAtPath_single_segment_path_is_a_noop`, and the positive-contrast `test_setAtPath_two_segment_path_writes_to_instance_entry`. The full-spec review's M4 (M2 carry-forward from Phase 7.5) was actually closed before the full-spec review was authored; no new test needed. `make test` confirms all three pass (223 premium tests green).

**L3 (escalated to Medium) — Wrapper-shape detection collision with user-defined field handles `values` / `lostValues`**

Disambiguation approach chosen: **`$wceWrapper` sentinel key**.

Rationale: the handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` (enforced by ifm-1-1's lint, the JSON schema's `handle` patternProperties, and the `lintHandlePattern` script across 974 handles in 50 YAML files) forbids `$` as the first character of any user-defined field handle. A `$`-prefixed sentinel key is therefore guaranteed never to collide with a user field handle, even one whose handle is literally `values` or `lostValues` and whose type is compound (tabs / repeater / children). The sentinel approach is cleaner than structural disambiguation because the structural fallback (2 keys exactly named `values` + `lostValues`, both non-null non-array objects) is FUNDAMENTALLY ambiguous when a user defines two compound fields literally named `values` and `lostValues` — the structural shape is identical to the legacy wrapper. The sentinel resolves the ambiguity unambiguously.

Implementation:

1. `src/components/HiddenInput.tsx` — wrapper shape now emits `{ $wceWrapper: true, values, lostValues }` when top-level orphans are present. The dev-mode prev-snapshot parse honours both sentinel-tagged and legacy structural wrapper shapes for backward compatibility.
2. `src/main.tsx` — sentinel-first detection (`parsed.$wceWrapper === true`) with legacy structural fallback (`!hasSentinel && exactly 2 keys named values+lostValues, both non-null non-array objects`). The fallback is narrow on purpose; the documented limitation (a user-defined two-compound-field `values + lostValues` legacy save would still misclassify) is accepted as the cost of pre-sentinel post compatibility and is documented inline. Once such a post is re-saved through HiddenInput, the sentinel takes over.
3. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — three callsites (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) used the same purely-structural discriminator. Per the `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` lesson (weight 3 after this fix), factored into a private `extractValuesAndLostValues(array $data): array` helper that applies the sentinel-first / structural-fallback discipline. All three callsites now route through the helper.
4. `src/lib/sectionsDataLayer.test.ts` — added a Vitest regression test `sentinel disambiguates wrapper vs user-defined `values` + `lostValues` compound fields` that pins three scenarios: sentinel-tagged wrapper save round-trip; legacy two-compound-field flat payload (documents the structural-fallback limitation); sentinel-tagged payload with user-named `values` and `lostValues` fields INSIDE the wrapper resolves unambiguously.
5. `src/components/HiddenInput.test.tsx` — updated the existing wrapper-shape emission test to verify `$wceWrapper === true` is present.
6. The existing legacy-`values`-named-field regression test (added in Phase 1) was left intact; it pins a complementary scenario (user-named `values` PLUS other top-level fields → flat shape).

Schema re-emission: not needed. The wrapper shape is a runtime payload contract; it does not appear in `component.schema.json` or `post-type.schema.json`. `npm run check:schema` confirms schemas are up to date.

### Lessons (Decision 2)

- `live-user-reproductions-belong-to-agent-browser-not-playwright`: weight 3 → 4 in `lessons/index.yaml`. Detail file has no weight frontmatter; no change needed there.
- `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`: weight 2 → 3 in `lessons/index.yaml`. Detail file has no weight frontmatter; no change needed there.

### Templates (Decision 3)

- **T1** — `templates/review/full-spec-review.md` § 5a (under "Previous Review Integration") now carries a "Dual-Write Retroactive Sweep" sub-step that walks `reviews/` against `tasks/index.yaml`'s `meta.phases` array and flags any phase missing its canonical `reviews/phase-{N}-review.md`. Mechanical sweep example included.
- **T2** — `.frameworks/praxis/routes/create-tasks/SKILL.md` Playwright-vs-agent-browser gating section (which already existed) updated to reflect the weight 3 → 4 promotion of `live-user-reproductions-belong-to-agent-browser-not-playwright` and to cite the ifm-review-full L1 second-application evidence.
- **T3** — `templates/review/human-decision.md` carries a new "Closure-Phase Sidebar: Live-Regression Closure Verification" section appended after the three Decisions. The sidebar applies when the review under decision is a closure-phase / full-spec review for a spec containing live-site reproduction work, and gives three explicit resolution paths (run now / waive with rationale / BLOCK).
- `templates/composition-diagram.md` — Review Template Selection subsection updated to describe the new T1 sub-step in `review/full-spec-review.md` and the new T3 sidebar in `review/human-decision.md`. (Per the non-negotiable template-change discipline.)
- T4 (deviation-budget appendix codification) — SKIPPED per reviewer-deferred verdict.

## Validation gates

All green at HEAD:
- `npm run type-check` — pass (exit 0, no output).
- `npm run lint` — pass (exit 0, no output).
- `npm run test -- --run` — pass (123 test files, 1959 tests, all green; one new test added vs the review's 1958 baseline for the sentinel disambiguation).
- `make test` — pass (free: 406 tests, 1323 assertions; premium: 223 tests, 1187 assertions).
- `npm run lint:config` — pass (10 components + 3 post-types, 0 failed).
- `npm run check:schema` — pass (schemas up to date).
- `npm run build:free` — pass (built in 2.74s).
- `npm run build:premium` — pass (built in 2.88s).

## Files changed

In-repo, git-tracked:
- `src/main.tsx` (wrapper detection with sentinel-first discriminator)
- `src/components/HiddenInput.tsx` (sentinel emission in wrapper shape)
- `src/components/HiddenInput.test.tsx` (sentinel assertion in wrapper-emission test)
- `src/lib/sectionsDataLayer.test.ts` (new sentinel-disambiguation regression test; existing round-trip test serialiser updated to emit sentinel)
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (added `extractValuesAndLostValues` private helper; 3 callsites routed through it)
- `.context/praxis/specs/inactive-fields-and-migrations/spec.md` (A6 row updated)
- `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7-review.md` (new — propagated from per-task handoff)
- `.context/praxis/lessons/index.yaml` (two weight promotions)
- `.context/praxis/templates/review/full-spec-review.md` (T1)
- `.context/praxis/templates/review/human-decision.md` (T3)
- `.frameworks/praxis/routes/create-tasks/SKILL.md` (T2)
- `.context/praxis/templates/composition-diagram.md` (synced for T1 + T3)

## Lessons applied

- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — the wrapper-shape detection across TS (`main.tsx`) and PHP (RestController three callsites) must stay symmetric; both sides now apply the sentinel-first discipline.
- `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3 after this fix) — PHP factoring of `extractValuesAndLostValues` once for the 3 callsites instead of inlining the discriminator three times.
- `cross-source-schema-parity` (weight 5) — the wrapper-detection contract is a cross-source contract (TS HiddenInput emits, TS main.tsx parses, PHP RestController parses); the sentinel + structural-fallback shape is identical across all three sites.
- `test-failures-never-out-of-scope` (weight 5) — verified every gate green before declaring done; no caveats.
- `handoff-runtime-read` (weight 5) — re-read the actual codebase at HEAD instead of trusting the review report's claims (M4's PHPUnit test was already present at HEAD despite the review report saying it remained unaddressed; verified before re-implementing).

## Out of scope

- M1, M2, L1, L2, L4, L5 SKIPPED per Decision 1 verdict.
- T4 SKIPPED per Decision 3 verdict (reviewer-deferred).
- No new task creation (forbidden at closure phase).
- No `follow-up.md` authoring (user did not approve any deferrals).
- No status changes to `tasks/index.yaml` (documentation step owns that).
- No `completed.yaml` / `active.yaml` edits (ifm-final's scope).

## Discovery during execution

The full-spec review report classified M4 as "carried forward from Phase 7.5 review M2, remains unaddressed at HEAD." Runtime verification showed `SectionDescentTest.php` was actually committed at `c16c2634` ([ifm-7.5-review]: chore - Phase 7.5 review passed) with three tests pinning the no-op semantics — exactly the option-B remediation the human-decision result asked for. The review report was authored against an earlier HEAD or simply missed the file. No new test needed; the existing tests cover M4 fully. Surfacing this here rather than silently writing a redundant test.
