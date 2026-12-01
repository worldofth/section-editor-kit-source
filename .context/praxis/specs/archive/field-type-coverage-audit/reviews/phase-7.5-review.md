# Code Review: field-type-coverage-audit - Phase 7.5: Reclassify block-padding, link, icon as Free-Tier (adhoc)

## Summary

Phase 7.5 is a single-task adhoc phase (`ftc-7.5-1`) inserted between Phase 7 (dropdown UX fix) and Phase 8 (kitchen-sink extension) to reclassify three field types — `block-padding`, `link`, and `icon` — from premium-tier to free-tier. The reclassification lands four interlocking surfaces in one bounded scope:

1. **Feature-flag group narrowing**: split the existing `compound-fields` group (block-padding, link, address, map, location) into `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location).
2. **Build-profile edits**: enable `compound-fields-free` and `advanced-ui` in `free.yaml`; keep `compound-fields-premium`, `google-maps`, and the relational/content groups disabled.
3. **Two-place feature-flag-constant updates**: replace `__FEATURE_GROUP_COMPOUND_FIELDS__` with `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` / `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` in both `feature-flags.d.ts` (ambient declarations) and `vite.config.ts` (define block).
4. **YAML re-migration**: `git mv` of `block-padding.yaml`, `link.yaml`, `icon.yaml` from `wp-component-editor-pro/configs/field-types/` back to `wp-component-editor/configs/field-types/` (R100 renames preserving full history through ftc-5-1).
5. **Cross-source synchronisation**: coverage table, `spec.md` Free/pro YAML topology table (lines 136-143), and the prevention diagram updated in lockstep, plus an in-scope discovery-first deviation that corrected Phase 5/6 stale YAML-location cells in the coverage table.

All five mechanical validations (type-check, lint, test 130 files / 2037 tests, build, lint:config:field-types) re-run at review time and pass. The dual-site agent-browser asymmetric scenario (the load-bearing acceptance proof) passed: free site shows the three reclassified types and hides all eight still-premium types; premium site shows all 39 picker entries with no regression.

The single substantive finding is a Medium cross-source-parity miss: two stale `compound-fields` standalone-group references survive in the diagram corpus (the coverage-table Column Glossary at line 31, and the prevention-diagram cross-reference at line 237 which also references the old spec.md heading "after Phase 5"). One Low finding flags duplicate screenshot artefacts (4 filenames, 2 distinct images).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `vite-plugins/feature-flags.ts` | +2/-1 | PASS — group split clean; `FIELD_GROUPS` declaration-order entries replaced 1:2 |
| `build-profiles/free.yaml` | +6/-4 | PASS — group block edited; comment block updated to reflect split |
| `build-profiles/premium.yaml` | +5/-3 | PASS — group block edited; comment block updated |
| `vite-plugins/feature-flags.d.ts` | +2/-1 | PASS — ambient declare lines split 1:2 |
| `vite.config.ts` | +2/-1 | PASS — define block updated in lockstep |
| `vite-plugins/feature-flags.test.ts` | +32/-14 | PASS — all assertions updated; `expectedGroups` count incremented 10→11 |
| `src/contexts/FeatureFlagsContext.test.tsx` | +2/-1 | PASS — mock groups object updated to two new keys |
| `site/.../wp-component-editor/configs/field-types/block-padding.yaml` | 0/0 (R100 rename from pro) | PASS — pure rename, no content drift |
| `site/.../wp-component-editor/configs/field-types/link.yaml` | 0/0 (R100 rename from pro) | PASS — pure rename, no content drift |
| `site/.../wp-component-editor/configs/field-types/icon.yaml` | 0/0 (R100 rename from pro) | PASS — pure rename, no content drift |
| `.context/praxis/diagrams/architecture/field-type-coverage.md` | +18/-14 | WARN — table rows correct; legend at line 31 still references old `compound-fields` group name |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | +6/-4 | PASS — topology heading + Free/Pro rows + follow-up prose + AC#6 all updated |
| `.context/praxis/diagrams/architecture/field-type-addition-surface.md` | 0/0 | WARN — left unchanged (correct re: per-field absence) but Phase 5 cross-reference at line 237 still names the old `(after Phase 5)` heading |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean exit; FIELD_GROUPS split + two-place constants type-consistent |
| Lint | PASS | `eslint .` clean exit; no regressions |
| Tests | PASS | 130 files / 2037 tests / 0 failures (vitest run, re-verified at review time) |
| Build | PASS | `npm run build` (premium profile) clean exit; all 43 lazy-loaded chunks emitted |
| lint:config:field-types | PASS | Free plugin: 29/29 (includes 3 reclassified). Pro plugin: 10/10 (excludes 3 reclassified) |

## What's Good

- **Clean R100 rename detection on all three YAMLs.** `git diff e1775138~1..e1775138 --name-status` shows R100 for block-padding, icon, link. `git log --follow` chains back through ftc-5-1 → cev2-1-4 / cev2-1-3 / cev2-1-2 → eca80b68. Full history preserved per `refactors-replace` (weight 4).
- **YAML content invariance.** `git show e1775138:<new-path>` byte-matches `git show e1775138~1:<old-path>` for all three. No mid-move edits — pure renames.
- **`refactors-replace` introduce-new-then-delete-old discipline executed cleanly.** Zero hits for the standalone `compound-fields:` group key in production code (verified by `rg "'compound-fields'"` and `rg "^\s*compound-fields\s*:"`). The old key is removed from `FIELD_GROUPS`, both build profiles, both ambient declarations, the define block, and all test call-sites. No fallback or dual-entry preserved.
- **Two-place feature-flag-constants discipline held.** `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` declared in `feature-flags.d.ts` (lines 6-7) and defined in `vite.config.ts` (lines 34-35) in lockstep. No TS2304 risk; type-check passes.
- **Asymmetric browser-gate executed correctly.** Scenario A (free site) confirmed the three reclassified types APPEAR in the picker and all eight still-premium types ARE ABSENT. Scenario B (premium site) confirmed all 39 picker entries (29 free + 8 still-premium + 2 pro-exclusive) intact. The asymmetric pair is the regression-net per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4); a green-on-premium-alone result would have been insufficient.
- **Predecessor-scaffolding-cleanup classification rigorous.** The generator's classification table distinguished historical narrative (left unchanged: ftc-5-1/ftc-1-1/ftc-5-review handoffs, progress sessions, spec phase-table prose, active.yaml, ftc-6-1 generator prompt) from forward-looking docs (updated: coverage table Known Gaps section, spec.md AC#6). Zero historical artefacts mutated. Reviewer-side `rg` confirms the classification holds across the spec and lessons corpus.
- **In-scope deviation correctly classified.** The Phase 5 / Phase 6 YAML-location cell corrections (eight rows: address/map/location/post-object/taxonomy/user/menu/oembed `free ❌ (should be pro)` → `pro ✅`; global-section `missing ❌` → `pro ✅`) are bounded one-cell corrections to facts already validated by prior phases. Classified `pre_approved: true, budget_counted: false` per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3). Defensible — the alternative (Phase 10 catches them) would have left the table stale through Phase 8 + Phase 9 author workflows.
- **Cross-source-parity update on the load-bearing artefact (spec.md).** Heading line 136 updated to "after Phase 7.5"; Free row line 140 now includes `link, icon, block-padding`; Pro row line 141 omits them; follow-up prose line 143 names the Phase 7.5 reclassification AND confirms `global-section` presence (folding in the Phase 6 closure); AC#6 line 219 updated to the post-Phase-7.5 count (8 + 2 = 10 pro / 29 free). The Step 3aa documentation precondition (`git diff -- spec.md` must show concrete row edits) caught the procedurally-risky edit.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Coverage table Column Glossary still references the old `compound-fields` group name.**

`field-type-coverage.md` line 31 (Column Glossary, "Feature group" row):

> `address`, `map`, `location` appear in **two** groups: `compound-fields` and `google-maps`.

After the Phase 7.5 split, the actual group name in `FIELD_GROUPS` is `compound-fields-premium`, not `compound-fields`. The data rows at lines 41, 59, 60 correctly show `compound-fields-premium, google-maps`; the legend prose did not get the same sweep. This is a parity discipline violation per `cross-source-schema-parity` (weight 5, fundamental) — the legend is part of the table's contract and any downstream consumer reading the glossary will see a group name that no longer exists in the codebase. The fix is a one-word edit (`compound-fields` → `compound-fields-premium`) plus a changelog touch-up if desired.

**M2 — Prevention diagram Phase 5 cross-reference names the renamed spec.md heading.**

`field-type-addition-surface.md` line 237:

> **Phase 5 free→pro YAML migration**: see `spec.md` Architecture Overview "Free/pro YAML topology (after Phase 5)" and spec Phase 5 (`ftc-5-1`) for the precedent migration of 11 misplaced premium YAMLs ...

The spec.md heading was renamed to `Free/pro YAML topology (after Phase 7.5)` in this phase's diff. The prevention-diagram cross-reference at line 237 still names the old `(after Phase 5)` heading; readers following the link will not find that heading literally — the closest substring match is the new heading. This is a `cross-source-schema-parity` (weight 5) finding — the diagram's cross-reference to spec.md silently drifted when the spec.md heading shifted. The generator's "purely structural, no edit required" classification (recorded in the handoff and progress session) was correct about the body of the diagram but missed this single cross-reference line. The phrase "11 misplaced premium YAMLs" later in the same sentence is defensible as historical narrative about Phase 5 itself (and was correctly classified as such), but the *heading reference* points at a heading that no longer exists.

Suggested fix: update the cross-reference to read `"Free/pro YAML topology"` without the phase qualifier, or update it to `"(after Phase 7.5)"`. Either resolves the drift; the former is more future-proof.

### Low (L)

**L1 — Duplicate checkpoint screenshot artefacts.**

The four browser checkpoints (`checkpoint-01-free-picker-full-list.png`, `checkpoint-02-free-picker-three-types-visible.png`, `checkpoint-03-premium-picker-full-list.png`, `checkpoint-04-premium-picker-coverage-intact.png`) are two distinct images:

```
af30f2e7eba8e398b9e8132c0c61e84e  checkpoint-01-free-picker-full-list.png
af30f2e7eba8e398b9e8132c0c61e84e  checkpoint-02-free-picker-three-types-visible.png
ec092c59d6b4e44dbb9d8ea31baca808  checkpoint-03-premium-picker-full-list.png
ec092c59d6b4e44dbb9d8ea31baca808  checkpoint-04-premium-picker-coverage-intact.png
```

Each pair (free / premium) is byte-identical. The factual evidence is intact (one screenshot per site shows the picker open with category tabs and visible field types), but the labeling implies four distinct proof frames where only two exist. The evaluator handoff names four screenshots in `browser_checkpoints` as though each is a unique artefact. Recommend: either delete the duplicates and rename to two file names, or capture two genuinely distinct frames per site (e.g., the "full picker list" plus a category-filtered view) so each filename has a unique payload.

### Process Observations

#### Common Friction Points

- **Stale free-bundle preflight.** The evaluator's process reflection flagged that `npm run build` (Phase 1 mechanical check) builds only the premium profile; the free bundle remained at its previous timestamp. The browser scenario required an explicit `npm run build:free` round-trip. This is the canonical `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) failure mode — the bundle-freshness check correctly caught it, but at the cost of one extra build cycle. Worth surfacing as a template note (see Section 3 R1).
- **Coverage-table stale-cell accumulation.** The generator's process reflection flagged that the coverage table had accumulated eight stale YAML-location cells from Phase 5 and one from Phase 6, never updated when those phases closed their gaps. The Phase 7.5 generator fixed them as a discovery-first in-scope deviation, but the pattern is preventable: per-phase generator prompts should explicitly include a "touch the coverage table" step when the phase closes a coverage-table gap. Worth surfacing as a template suggestion (see Section 3 R2).
- **URL-quoting friction in agent-browser.** The evaluator's first attempt at `agent-browser open <admin-url-with-query-params>` was eaten by zsh glob expansion. Wrapping the URL in double quotes fixed it. Worth a one-line addition to the agent-browser skill's common-patterns documentation.

#### Effective Patterns

- **Parallel-batch read at task open.** The generator opened build-profiles, feature-flags.ts, feature-flags.d.ts, vite.config.ts, package.json, coverage.md, spec.md in a single parallel Read batch, eliminating multi-round discovery. No reflection-flagged friction on the read phase.
- **Single-snapshot agent-browser scenarios.** Both Scenario A (free) and Scenario B (premium) needed only one snapshot per site to surface the load-bearing assertions (presence of three reclassified types + absence of eight still-premium types in free; presence of all 39 entries in premium). No retries, no zoom-in passes.
- **Pre-classification of historical-vs-forward-looking hits.** The generator's classification table for the predecessor-scaffolding-cleanup grep landed correctly first-attempt: 2 forward-looking hits updated; all historical narrative left unchanged. The evaluator cross-checked the table against rg output and confirmed agreement.

#### Prompt Improvement Recommendations

See Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Six lessons prescribed for `ftc-7.5-1`. Verification table below maps each prescribed lesson against (a) the generator's self-report in `### Lessons Applied`, (b) the code-evidence verdict from independent re-read of the diff, and (c) status.

| Lesson | Weight | Prescribed | Self-Reported | Code Verdict | Status |
|---|---|---|---|---|---|
| `refactors-replace` | 4 | Yes | Yes (group split: introduce-new → delete-old; sweep verified) | Confirmed — `rg "'compound-fields'"` zero hits in production code; `git diff` shows all call-sites swept in same commit (test files, ambient, define, profiles) | EFFECTIVE |
| `cross-source-schema-parity` | 5 | Yes | Yes (3 artefacts updated in lockstep: coverage table, spec.md, prevention diagram) | PARTIALLY confirmed — spec.md fully synced (lines 136-143 + AC#6); coverage table data rows synced (lines 41/43/56/58-60); coverage table glossary line 31 NOT synced (M1); prevention-diagram cross-reference at line 237 NOT synced (M2). Two cross-source-parity misses surface in the same lesson's domain. | EFFECTIVE-WITH-GAPS |
| `predecessor-scaffolding-cleanup-at-contract-shift` | 2 | Yes | Yes (discriminator-grep with three-category classification; 2 forward-looking hits updated, all historical left unchanged) | Confirmed — independent rg cross-check shows the generator's table matches; no historical artefacts mutated. The lesson's discriminator-grep + classification taxonomy worked exactly as designed. | EFFECTIVE |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` | 4 | Yes | Yes (no Playwright spec authored; kitchen-sink coverage owned by ftc-8-1) | Confirmed — `git status --short \| rg 'tests/e2e/.*\.spec\.ts'` empty; the `⚠️ tier-mismatch` marker on link's kitchen-sink column is a documentation signal for Phase 8, not a Playwright spec. Boundary held. | EFFECTIVE |
| `feature-flag-constants-live-in-two-places` | 2 | Yes | Yes (new group-level constants split in lockstep across feature-flags.d.ts + vite.config.ts) | Confirmed — both touchpoints updated to the two new names; type-check passes. The per-field constants for the three reclassified types correctly remained intact (group-membership shift changes their resolved value at build time without needing a per-field edit). | EFFECTIVE |
| `discovery-first-scope-expansion-vs-phase-boundary-deferral` | 3 | Yes | Yes (one in-scope deviation: coverage-table stale-cell cleanup for Phase 5/6 rows) | Confirmed — the eight-row cleanup is bounded (single file, one-cell edits, no multi-file reasoning) and classified `pre_approved: true, budget_counted: false`. Defensible — the alternative (Phase 10 catches them) would have left the table stale through Phase 8 + Phase 9. | EFFECTIVE |

Summary: all six lessons demonstrably fired in the diff. The cross-source-schema-parity lesson (weight 5) caught the bulk of its targets (spec.md + coverage table data rows + prevention diagram body) but missed two parity points (coverage-table glossary at line 31, prevention-diagram cross-reference at line 237) — those misses are M1 and M2 in Section 1. The lesson itself is functioning as intended; the diff just under-applied it at two specific friction points.

### Suggested Actions

**Action 1: No weight change for `cross-source-schema-parity` (weight 5).** Despite the two parity misses in this phase, the lesson is fundamental (weight 5) and the misses are localised — one legend cell, one cross-reference line — not a systemic application failure. Lowering the weight would be wrong; raising it isn't possible (already at the maximum). Instead, sharpen the operational shape with a sub-discipline (see Action 2).

**Action 2: Sharpen `cross-source-schema-parity` summary to include "legend / cross-reference sweep" as an explicit sub-discipline.** The current summary names "predecessor-output static-context", "evaluator confirmatory grep across all N sources", and "fixture-driven cross-runner parity tests" as the three sub-disciplines. Add a fourth: **"renamed-identifier sweep across legend, glossary, and cross-reference prose, not just data rows / code symbols"**. The Phase 7.5 misses are exactly this shape — the group-name rename swept code + data-row cells cleanly but missed prose mentions in the glossary and cross-reference sections. The new sub-discipline would be the prophylactic.

Proposed wording (delta to current summary):

> Four subdisciplines: (1) predecessor-output static-context ...; (2) evaluator confirmatory grep across all N sources ...; (3) fixture-driven cross-runner parity tests ...; (4) **renamed-identifier sweep across legend, glossary, and cross-reference prose, not just data rows / code symbols — the rename grep must include doc-prose lines where the identifier is named informally (e.g., "appears in two groups: `compound-fields` and `google-maps`")**.

**Action 3: Consider increasing weight of `discovery-first-scope-expansion-vs-phase-boundary-deferral` (currently 3).** This is the third successful in-scope-bounded application this spec (ftc-3-1 schema-pipeline post-process gap, ftc-4-1 composer.json + opis $id absolute-URI override, ftc-7.5-1 coverage-table stale-cell cleanup). The pattern is firing reliably and the in-scope decisions have held up under review. A bump from 3 → 4 would be defensible, but not urgent — leave for now and revisit at full-spec review.

**No new lessons recommended.** All findings in this phase are downstream applications of existing lessons (cross-source-schema-parity for M1/M2; bundle-rebuild-precondition for the evaluator's free-bundle preflight friction; etc.). No novel pattern emerges that isn't already captured.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ftc-7.5-1` was the only substantive task in this phase. The task-creation-result handoff (`tasks/ftc-7.5-1/handoffs/task-creation-result.md`) is unusually detailed — 88 lines — and the generator's execution mapped cleanly to the task author's stated intentions. Per-dimension:

- **Prompt effectiveness**: HIGH. The task author's load-bearing decision (the `compound-fields` group narrowing) was prescribed explicitly in a "Scope Decision" section (Step 0, before any code edit), with the group-split approach named and the rejected alternatives (per-field overrides, broad enablement with React-side filtering) listed. The generator picked the prescribed shape without exploration. The Step 3 cross-source synchronisation deliverables (3a coverage table, 3b spec.md, 3c prevention diagram) were enumerated as a first-class step rather than an afterthought; the generator's diff shows all three artefacts addressed in the same commit.
- **Prompt issues**: None traceable to ambiguous, missing, or conflicting instructions. The two parity misses (M1, M2) are not traceable to prompt ambiguity — the prompt explicitly named the coverage table glossary and the prevention diagram as Step 3a / Step 3c deliverables. The generator decided "no edit required" for the prevention diagram body (correctly per the per-field-enumeration test) and missed the cross-reference line at 237 in the same pass. The Column Glossary miss is similar — the cell-by-cell sweep landed on data rows but skipped legend prose. A sharper prompt instruction ("sweep legend + cross-reference + prose lines that name the renamed identifier, not just data cells") would close the gap; this maps to the Section 2 Action 2 suggestion.
- **Template catalogue usage**: GOOD. Pipeline base is `templates/base/standard-pipeline.yaml`. Generator template is `templates/generator/refactor.md` adapted with seven customisations (Predecessor Output section, Scope Decision section, Cross-Source Synchronisation deliverables, predecessor-scaffolding-cleanup discriminator-grep, feature-flag-constants verification, What Stays clause, Boundaries clause). Evaluator template is `templates/evaluator/prompt.md` adapted with seven task-specific audits (A.1–A.7) and a stripped mechanical menu. Documentation template is `templates/documentation/standard.md` adapted with a Step 3aa spec.md edit-verification clause. The adaptations are well-justified and the customisations match the task's shape.
- **Validations accuracy**: GOOD. The `[type-check, lint, test, build, lint-config-field-types, browser]` array is correct and complete. `php-test` correctly excluded (no PHP edits). The evaluator's A.1–A.7 task-specific audits are well-targeted; A.5's historical-vs-forward-looking distinction is the protective discipline that kept ftc-5-1's handoffs from being mutated.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| `ftc-7.5-1` | `templates/base/standard-pipeline.yaml` | 5 customisation entries (generator: refactor.md +7 adapt points; evaluator: prompt.md +7 audits + dual-site asymmetric scenario; documentation: standard.md +1 Step 3aa clause; no static context files) | None — generator executed within the customised template scope. The two parity misses (M1, M2) are prompt-scope misses, not template-shape deviations. |
| `ftc-7.5-review` | `templates/base/review-pipeline.yaml` | 1 customisation (review template adapted with Phase 7.5-specific focus areas F1–F6 and four phase-specific appendices) | This task is the review currently in progress; deviation assessment N/A. |

### Pattern Observations

**Customisation candidates**: None at the 2+-task threshold (Phase 7.5 has only one substantive task).

**Context removal candidates**: None — no static context files were placed in the task folder (the task author correctly chose runtime Read over static snapshot for canonical project files, matching the pattern established by ftc-5-1 and ftc-7-1).

**Optional step candidates**: None — every pipeline step fired and produced its expected handoff.

**Handoff format candidates**: The four-line evaluator `browser_checkpoints` block enumerates four screenshots that are factually two (L1 finding). The handoff format itself is fine (the YAML shape is descriptive and unambiguous); the L1 is an artefact-deduplication issue, not a format issue.

**Cross-phase pattern (informational)**: Three consecutive successful discovery-first-scope-expansion applications across this spec (ftc-3-1, ftc-4-1, ftc-7.5-1) suggest the lesson is reliably firing and the in-scope decisions are well-calibrated. This is positive evidence for the Section 2 Action 3 weight-bump suggestion, but does not produce a Section 3 template change.

### Specific Recommendations

**Recommendation R1** (priority: medium)

- **Template**: `templates/evaluator/prompt.md` (or the evaluator's standard preflight section)
- **Change**: Add an explicit note in the Phase 2 bundle-freshness preamble that `npm run build` (the Phase 1 mechanical check) builds only the **premium** profile by default. When source files in the diff include build-profile or feature-flag changes, the evaluator MUST run `npm run build:free` explicitly before the free-site browser scenario; relying on the Phase 1 `npm run build` alone leaves the free bundle stale.
- **Evidence**: `ftc-7.5-1` evaluator-result-1.md (Bundle Freshness Check section) explicitly documented this friction. The bundle-freshness check correctly caught the stale free bundle but at the cost of an extra round-trip. The evaluator's process reflection flagged this as a recurring pattern.
- **Rationale**: The friction is preventable by a one-line evaluator-template addition. Without it, future evaluators on build-profile-touching phases will repeat the round-trip. This aligns with `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

**Recommendation R2** (priority: medium)

- **Template**: `templates/generator/refactor.md` (or any generator template whose deliverable closes a row-level gap in a hand-maintained doc table)
- **Change**: Add a step labelled "Touch the coverage table" (or, more generally, "Touch the audit-time twin artefact") any time the deliverable closes one or more ❌ cells in a coverage / audit table. The step is a one-line directive: open the table, locate the affected rows, flip the ❌ cells to ✅, append a changelog entry. The step prevents stale-cell accumulation across phases.
- **Evidence**: `ftc-7.5-1` generator-result-1.md and process-reflection-generator.md both flagged that the coverage table had accumulated eight stale Phase 5 cells and one stale Phase 6 cell, never updated when those phases closed their gaps. The Phase 7.5 generator fixed them as a discovery-first in-scope deviation. The same shape will recur in any spec with a phase-closes-gap structure and a hand-maintained audit table.
- **Rationale**: Per-phase touch-the-table prevents Phase 10 (or, here, Phase 7.5) from discovering accumulated drift. The cost of the per-phase step is ≤1 minute of generator effort; the cost of the alternative is review-time discovery cycles and accumulating risk that the audit table mis-leads downstream consumers.

**Recommendation R3** (priority: low)

- **Template**: The agent-browser skill's common-patterns documentation (not in this spec's scope, but worth flagging upstream)
- **Change**: Add a one-line note that URLs containing query parameters (`?`, `&`, `=`) must be wrapped in double quotes when passed to `agent-browser open` from a zsh shell. Without the quotes, zsh glob expansion eats the URL and the open command fails with "no matches found".
- **Evidence**: `ftc-7.5-1` evaluator process reflection flagged this friction. Same pattern would have applied to ftc-5-1, ftc-6-1, ftc-7-1 evaluator sessions; the friction is generic to the project's agent-browser usage.
- **Rationale**: One-line documentation prevents repeated friction across every future evaluator that opens an admin URL with `?page=...`.

---

## Phase 7.5-Specific Analyses

### Appendix A — Group-Narrowing Disposition

The generator chose the prescribed group-split shape (no deviation from the Scope Decision section). Below is the structural verdict.

**Group names**: `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location). Bikeshed-acceptable per the task prompt — names are consistent with the existing `lowercase-kebab-with-suffix` convention (`core-fields`, `wordpress-media`, `global-sections`).

**Group membership distribution**:

| Group | Members | Tier intent |
|---|---|---|
| `compound-fields-free` | block-padding, link | Free (enabled in free.yaml + premium.yaml) |
| `compound-fields-premium` | address, map, location | Premium (disabled in free.yaml; enabled in premium.yaml) |
| `advanced-ui` | icon | Free (enabled in free.yaml + premium.yaml) — group flipped on for icon reclassification |
| `google-maps` | address, map, location | Premium (disabled in free.yaml; enabled in premium.yaml). Multi-group field rule: address/map/location need BOTH compound-fields-premium AND google-maps enabled. |

**Build-profile state**:

| Profile | `compound-fields-free` | `compound-fields-premium` | `advanced-ui` | `google-maps` |
|---|---|---|---|---|
| free.yaml | true | false | true | false |
| premium.yaml | true | true | true | true |

**Repository-wide `rg compound-fields` sweep**: Zero hits for the standalone `'compound-fields'` group key in `src/`, `vite-plugins/`, `build-profiles/`, or scripts. All remaining hits in production code are to the new suffixed identifiers (`compound-fields-free` / `compound-fields-premium`). Verified by:

- `rg "'compound-fields'"` → zero hits in src/vite-plugins/build-profiles
- `rg "^\s*compound-fields\s*:"` → zero hits in src/vite-plugins/build-profiles (two hits in `.context/praxis/specs/archive/performance-and-flags/spec.md` and one in `.context/praxis/specs/archive/premium-architecture-and-section-tools/tasks/pa-7-5/generator/predecessor-output.md` — both archive specs; correctly left alone)

The two prose-level stale references in the diagram corpus (M1 coverage-table glossary line 31; M2 prevention-diagram line 237) are NOT picked up by the structural sweep because they reference the identifier informally within prose; they are the parity-discipline misses surfaced in Section 1.

**Disposition**: The group split is structurally clean and preserves the "group membership = tier classification" invariant. No alternative shapes (per-field overrides, React-side filtering) were considered necessary. APPROVE.

### Appendix B — Cross-Source Schema Parity Verdict

Independent reviewer re-read of the three cross-source artefacts.

| Artefact | Relevant section | Post-Phase-7.5 expected state | Actual state | Verdict |
|---|---|---|---|---|
| `field-type-coverage.md` line 31 (Column Glossary, "Feature group") | Legend says `address/map/location` appear in two groups: `compound-fields` and `google-maps` | Should say `compound-fields-premium` and `google-maps` (matching the renamed group) | Still says `compound-fields` | **DIVERGE** (M1) |
| `field-type-coverage.md` line 41 (`address` data row) | Feature group cell should be `compound-fields-premium, google-maps`; YAML cell should be `pro ✅` | `compound-fields-premium, google-maps` / `pro ✅` | matches | MATCH |
| `field-type-coverage.md` line 43 (`block-padding` data row) | Tier `free`; Feature group `compound-fields-free`; YAML `free ✅` | `free` / `compound-fields-free` / `free ✅` | matches | MATCH |
| `field-type-coverage.md` line 56 (`icon` data row) | Tier `free`; Feature group `advanced-ui`; YAML `free ✅` | `free` / `advanced-ui` / `free ✅` | matches | MATCH |
| `field-type-coverage.md` line 58 (`link` data row) | Tier `free`; Feature group `compound-fields-free`; YAML `free ✅`; kitchen-sink marker `⚠️ tier-mismatch` | `free` / `compound-fields-free` / `free ✅` / `⚠️ tier-mismatch` | matches | MATCH |
| `field-type-coverage.md` lines 59-60 (`location`, `map` data rows) | Feature group `compound-fields-premium, google-maps`; YAML `pro ✅` | matches | matches | MATCH |
| `spec.md` line 136 (Free/pro YAML topology heading) | "after Phase 7.5" | matches | matches | MATCH |
| `spec.md` line 140 (Free row) | Includes `link, icon, block-padding` | includes them | matches | MATCH |
| `spec.md` line 141 (Pro row) | Excludes `link, icon, block-padding`; lists post-object/taxonomy/user/menu/address/map/location/oembed/global-section/shortcode | matches | matches | MATCH |
| `spec.md` line 143 (follow-up prose) | Names Phase 7.5 reclassification; confirms global-section presence | matches | matches | MATCH |
| `spec.md` line 219 (AC#6) | Post-Phase-7.5 distribution: 8 premium + global-section + shortcode = 10 in pro; 29 free | matches | matches | MATCH |
| `field-type-addition-surface.md` body (Steps 1-10) | No per-field enumeration of premium-only types | confirmed structural | matches | MATCH |
| `field-type-addition-surface.md` line 237 (Phase 5 cross-reference) | Cross-reference to spec.md heading | references "(after Phase 5)" — heading no longer exists by that name | **DIVERGE** (M2) |

**Two DIVERGE rows surface as M1 and M2 in Section 1.** All other cross-source-parity targets MATCH. The discipline held for the bulk of the rename but missed two prose-level references; the Section 2 Action 2 sharpening is the prophylactic.

### Appendix C — YAML Migration Audit Trail

Per-file rename-detection and content-invariance verification.

| File | Pre-7.5 path | Post-7.5 path | git diff rename detection | Content invariance | History chain |
|---|---|---|---|---|---|
| block-padding.yaml | `wp-component-editor-pro/configs/field-types/block-padding.yaml` | `wp-component-editor/configs/field-types/block-padding.yaml` | R100 (confirmed by `git diff e1775138~1..e1775138 --name-status`) | byte-identical (confirmed by `git show e1775138:<new> \| diff - <(git show e1775138~1:<old>)`) | e1775138 (ftc-7.5-1) → 714e61f6 (ftc-5-1) → 7d15fbe6 (cev2-1-4) → e314304d (cev2-1-2) → eca80b68 (cev2-1-1) |
| link.yaml | `wp-component-editor-pro/configs/field-types/link.yaml` | `wp-component-editor/configs/field-types/link.yaml` | R100 | byte-identical | e1775138 → 714e61f6 → 7d15fbe6 → e314304d → eca80b68 |
| icon.yaml | `wp-component-editor-pro/configs/field-types/icon.yaml` | `wp-component-editor/configs/field-types/icon.yaml` | R100 | byte-identical | e1775138 → 714e61f6 → 8b049a47 (cev2-1-3) → e314304d → eca80b68 |

All three R100 — clean renames, no mid-move edits. Full history preserved via `git mv`. No content drift; the migration is a pure rename, exactly as `refactors-replace` (weight 4) prescribes. CLEAN.

### Appendix D — Predecessor-Scaffolding-Cleanup Audit

Reviewer-side `rg` cross-check against the generator's classification table.

**Reviewer's independent grep** (`rg -i '11 (premium|misplaced)' .context/praxis/`):

The generator's classification table named:

- 2 forward-looking hits that were updated: coverage table Known Gaps line 99, spec.md AC#6 line 219.
- 4 historical narrative buckets that were left unchanged: spec.md line 78 (Phase 5 description), active.yaml lines 15-17 (spec creation description), all ftc-5-1/ftc-1-1/ftc-5-review handoffs + progress sessions, ftc-6-1 generator prompt line 19.

**Reviewer agreement check**:

| Hit class | Generator action | Reviewer assessment | Verdict |
|---|---|---|---|
| Coverage table line 99 (Known Gaps section) | Updated to note "Phase 7.5 reclassified 3 of 11 back to free" | Correct — Known Gaps is forward-looking documentation of the current state | AGREE |
| spec.md AC#6 line 219 | Updated to post-Phase-7.5 distribution | Correct — AC is forward-looking, must reflect the current closure state | AGREE |
| spec.md line 78 (Phase 5 description in phase table) | Left unchanged | Correct — phase table records what Phase 5 did, not what now is | AGREE |
| active.yaml lines 15-17 (spec creation description) | Left unchanged | Correct — historical record of spec creation | AGREE |
| All ftc-5-1 / ftc-1-1 / ftc-5-review / ftc-6-1 handoffs and progress sessions | Left unchanged | Correct — handoffs and progress sessions are immutable audit trail | AGREE |
| field-type-addition-surface.md line 237 ("11 misplaced premium YAMLs" in the Phase 5 cross-reference paragraph) | Left unchanged | DEFENSIBLE-WITH-CAVEAT — the phrase "11 misplaced premium YAMLs" is genuinely historical narrative about Phase 5's scope. But the same sentence also contains the broken heading cross-reference ("after Phase 5"), which IS a forward-looking parity miss. The two are separable; the historical phrase is left correctly, the heading reference is the M2 finding. | AGREE-ON-HISTORICAL / DISAGREE-ON-HEADING-REFERENCE (M2) |

**Conclusion**: Zero historical artefacts were mutated. The generator's three-category classification framework worked exactly as designed for the discriminator-grep hits. The one DISAGREE entry is on the sentence at line 237 of the prevention diagram, where the historical phrase and the heading reference share a clause — the generator correctly left the historical phrase alone but missed the heading-reference drift. This is the M2 finding in Section 1, not a classification failure of `predecessor-scaffolding-cleanup-at-contract-shift`.

`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) functioned as intended. CLEAN at the classification level; the residual M2 finding is a `cross-source-schema-parity` (weight 5) miss, not a predecessor-cleanup miss.

---

## Recommendation: REQUEST_CHANGES

The phase landed all four interlocking surfaces (group split, two-place constants, YAML migration, cross-source docs) correctly and the load-bearing dual-site browser scenario passed cleanly. All five mechanical validations re-run at review time pass without regression. No findings at Critical or High. The trust-model boundary (no React, no PHP, no Playwright spec authoring) held.

Two Medium parity-discipline misses surface in the diagram corpus:

- **M1** — coverage-table Column Glossary at line 31 still names the old `compound-fields` group identifier.
- **M2** — prevention-diagram Phase 5 cross-reference at line 237 still names the old spec.md heading `Free/pro YAML topology (after Phase 5)`.

Both are one-line edits and both share the same shape: a prose-level reference to a renamed identifier survived a code-and-data-row-level sweep. Neither is load-bearing for the phase's acceptance proof, but together they meet the canonical REQUEST_CHANGES threshold per the prompt: "Cross-source parity divergence (Appendix B has DIVERGE rows)" — Appendix B has two DIVERGE rows.

One Low finding (L1 — duplicate checkpoint screenshots) is informational and does not change the recommendation. The Section 3 template recommendations (R1 free-bundle preflight, R2 per-phase touch-the-table, R3 agent-browser URL quoting) are aspirational improvements for future tasks, not blockers for Phase 7.5 closure.

**Suggested remediation path**: route to review-fix to close M1 and M2 (two one-line edits), and optionally deduplicate the four screenshots into two distinct frames or two filenames (L1). The remediation diff should be ≤6 lines of doc edits; no source-code change is required.

After remediation:
- M1: edit `field-type-coverage.md` line 31 `compound-fields` → `compound-fields-premium`
- M2: edit `field-type-addition-surface.md` line 237 `(after Phase 5)` → `(after Phase 7.5)` (or drop the parenthetical entirely for future-proofing)
- L1 (optional): deduplicate or rename screenshots so each filename has a unique payload

Once those land, Phase 7.5 is APPROVE-ready and Phase 8 can begin authoring kitchen-sink coverage for the three reclassified types per the dependency chain (ftc-8-1 depends on ftc-7.5-1).
