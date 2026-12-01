# Code Review: field-type-coverage-audit - Phase 5: Migrate Premium YAMLs Free → Pro

## Summary

Phase 5 physically migrated 11 premium field-type YAMLs (`post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `link`, `icon`, `block-padding`, `oembed`) from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` using `git mv` (all 11 staged as `R100` renames — zero content drift). `package.json`'s `lint:config:field-types` script was extended from a single invocation to two `&&`-chained invocations covering both directories. Spec assumption rows A4 (hardcoded paths in tests/src/cli/scripts) and A7 (React-side feature-flag filter) were resolved from `Pending` to `Confirmed` with zero action items required. The implementation diff is a clean structural cut — eleven file renames + one line of `package.json` + spec.md row updates, with no edits to `AdminPages.php`, `scripts/lint-config.js`, the prevention diagram, or the pre-existing `shortcode.yaml`.

The migration closes Spec Acceptance Criterion #6 and removes the latent free/pro UX leak documented in the originating problem statement. Acceptance was verified asymmetrically via agent-browser against both Docker sites: the 11 migrated field types and their premium-only category buttons (`Compound`, `Icon`, `WordPress Relational`) are absent from the free picker, and all 12 premium field types (11 migrated + the pre-existing `shortcode.yaml`) are present in the premium picker with no admin error notices on either site.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| 11 × `site/.../wp-component-editor/configs/field-types/<basename>.yaml` → `site/.../wp-component-editor-pro/configs/field-types/<basename>.yaml` | R100 ×11 (rename detection 100% similarity) | PASS |
| `package.json` | +1 / −1 (single line; `&&`-chained dual-directory invocation for `lint:config:field-types`) | PASS |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | A4 + A7 rows updated `Pending` → `Confirmed` with validation method + outcome | PASS |
| `site/.../wp-component-editor/includes/AdminPages.php` | 0 lines | PASS (no edits — predecessor surface preserved) |
| `scripts/lint-config.js` | 0 lines | PASS (no edits — out-of-scope refactor avoided) |
| `.context/praxis/diagrams/architecture/field-type-addition-surface.md` | 0 lines | PASS (no edits — reference material preserved) |
| `site/.../wp-component-editor-pro/configs/field-types/shortcode.yaml` | 0 lines | PASS (no edits — pre-existing premium YAML untouched) |
| `tests/e2e/` (Playwright specs) | 0 lines | PASS (no Playwright authoring — agent-browser was used per the lesson) |
| `src/admin/` (React picker code) | 0 lines | PASS (no React-side edits — A7 confirmed no filter exists) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exits 0; no output |
| Lint | PASS | `eslint .` exits 0; no output |
| Tests (JS) | PASS | 130 test files, 2035 tests, all passing (21.36 s) |
| Build | PASS | Premium build emits expected chunks (vendor-react 616 kB, main 604 kB, etc.); `✓ built in 2.91s` |
| `lint:config:field-types` | PASS | Two distinct invocations visible in output: free dir reports `26 files checked, 26 passed, 0 failed`; pro dir reports `12 files checked, 12 passed, 0 failed`. `&&` separator visible in expanded script header. |

The agent-browser dual-site scenario is not re-run by the review (per the prompt's explicit guidance — the evaluator's run is load-bearing and re-running risks fixture contamination). The evaluator handoff documents both scenarios with screenshot references and explicit per-field-type absent/present matrices.

## What's Good

- **Clean structural cut**. All 11 staged renames show `R100` (100% similarity — zero content drift). The free directory is empty of all 11 basenames post-migration; the pro directory holds exactly the expected 12 entries (11 migrated + pre-existing `shortcode.yaml`). The `refactors-replace` discipline was followed verbatim.
- **`git mv` discipline correctly applied**. `git log --follow` on the new paths chains back through pre-migration history (e.g., `post-object.yaml` reaches `cef-1-1`, `cev2-1-4`, `cev2-1-2`, `cev2-1-1` predecessors). The file history is intact and the audit trail is preserved.
- **Script extension is minimal and correct**. The `package.json` edit is a single-line change adding the second invocation with the `&&` separator. The `scripts/lint-config.js` source itself was untouched — the contract (one positional directory per invocation) was respected and the dual-directory ergonomic was achieved at the package-script level rather than via script-shape refactor.
- **Pre-migration audits were thorough**. The A4 grep covered five search roots (`tests/`, `src/`, `cli/`, `scripts/`, `site/web/app/plugins/`); the generator then ran a secondary per-filename sweep covering all 11 basenames. The A7 grep targeted the exact path identified in the plan (`src/admin/`) and returned zero hits, confirming the picker UI is a pure data consumer with no React-side filter to update.
- **Predecessor surface integrity**. `loadFieldTypes()`, `scanFieldTypesDirectory()`, `renderFieldTypeLoadErrors()`, `$fieldTypeLoadErrors`, and `isPremiumPluginActive()` all retain their post-Phase-4 shape (zero diff). The prevention diagram's `S5_pro` node and Step 5 prose are likewise unchanged.
- **Spec assumptions resolved cleanly**. A4 and A7 both moved `Pending` → `Confirmed` with concrete validation methods and one-sentence outcomes. The future reader of `spec.md` can trace exactly what grep was run, what root paths it covered, and what was found.
- **Lesson-alignment narrative is explicit, not implicit**. The generator's handoff names all four prescribed lessons; for `predecessor-scaffolding-cleanup-at-contract-shift` (which did not fire — there was no interim contract to clean up), the not-fired status is recorded explicitly per the lesson's "explicit acknowledgement satisfies the lesson-alignment discipline" guidance rather than being silently omitted.

---

## Section 1: Code Findings

No findings of any severity were surfaced by this review. All Phase 5-specific concerns (refactors-replace adherence, lint:config:field-types ergonomics, predecessor surface preservation, free/pro boundary correctness) verified clean against both the staged-diff record and the live filesystem state. Validation gates ran green. The dual-site browser scenario passed asymmetrically with both screenshots and explicit absent/present matrices in the evaluator handoff.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

None.

### Process Observations

#### Common Friction Points

The three process-reflection files for `ftc-5-1` describe a smooth execution; no recurring friction was reported across multiple reflections. Two single-point frictions surfaced:

- **Predecessor-iteration-count uncertainty** (generator reflection): when reading predecessor handoffs, the generator's prompt named `generator-result-1.md` with "read -2.md/-3.md if iteration happened" guidance. The generator had to run a `Glob` to discover whether `ftc-4-1` had multiple generator-result iterations before reading them. This is low-cost (one extra tool call per predecessor) but recurs on any task with iterating-predecessor uncertainty.
- **`git log --follow` returning empty on pre-commit staged renames** (evaluator reflection): the A.1 audit calls `git log --follow` on the new pro-directory paths. Because the generator's changes are staged but not yet committed (the orchestrator commits after evaluation), `git log` finds no history at the new paths. The empty output initially looked like broken rename detection. A second check via `git diff --cached --name-status` confirmed `R100` renames, which proves `git mv` was used — the history chains correctly post-commit. The friction was interpretive, not mechanical.

A second-point friction (also from the evaluator reflection) is the agent-browser navigation flow: the original prompt routed to `wce-config-content-types`, which didn't directly expose the field-type picker; the faster path was via the Sections list (`wce-config`) then Edit. This is a single-task observation worth noting but not a recurring pattern.

#### Effective Patterns

- **Parallel-read pattern at session start**. Both the generator and evaluator reflections call out that batching predecessor-handoff reads and context-file reads in parallel reduced round-trip time. The pattern is consistent with how the review template's context-loading procedure batches reads in step 7.
- **Pre-migration audit-then-act discipline**. The generator ran both A4 and A7 greps before staging the moves, recorded their exact commands and outputs, and classified each hit (generic directory reference vs specific filename hit) explicitly. This is the `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson behaving as designed.
- **`refactors-replace` verification sweep**. The generator's Step 4 sweep (`rg -F "${name}.yaml" site/.../wp-component-editor/configs/field-types/` for each of the 11 names) was the load-bearing post-move check — and it returned empty in a single attempt. The evaluator's A.2 audit re-ran the same sweep independently and matched.
- **Asymmetric dual-site browser verification with explicit per-field-type matrix**. The evaluator's free/premium asymmetry was unambiguous: the free picker snapshot showed 26 buttons (matching the 26 free-tier YAMLs exactly), the premium picker showed 38 (26 + 12). Premium-only category buttons (`Compound`, `Icon`, `WordPress Relational`) were absent from the free picker, confirming the loader's premium-conditional sweep is working as designed.

#### Prompt Improvement Recommendations

1. **Clarify pre-commit evaluation context in evaluator A.1 (git-history preservation audit)**.
   - Citing the evaluator reflection: "The current prompt's instruction to run `git log --follow` will always yield empty on a pre-commit evaluation and requires evaluator judgment to not misclassify it as broken history."
   - Recommended change: the evaluator prompt's A.1 section (and by extension, this review prompt's Appendix A.1) should specify the pre-commit vs post-commit context explicitly. For pre-commit evaluation, the correct check is `git diff --cached --name-status | rg '^R100'` to confirm rename similarity. For post-commit review, `git log --follow` is the correct check. Both this review prompt and the evaluator prompt should call out the distinction.
   - Template path: `templates/evaluator/prompt.md` (or wherever the migration-task evaluator pattern lives) and `templates/review/phase-review.md`.
   - Priority: medium (the distinction is clarifying, not blocking; an experienced evaluator can disambiguate).

2. **Add Glob hint to predecessor-iteration discovery in generator prompts**.
   - Citing the generator reflection: "For tasks with 'read generator-result-2.md / -3.md if iteration happened' guidance, the prompt could include a Glob pattern to run against the handoffs directory before reading, rather than requiring the agent to discover the iteration count implicitly."
   - Recommended change: when a generator prompt has predecessor-iteration-count uncertainty, include an explicit instruction like "First run `Glob 'tasks/<task-id>/handoffs/generator-result-*.md'` to enumerate iterations, then read the latest." The cost is one extra tool call per predecessor; the benefit is removing implicit discovery friction.
   - Template path: `templates/generator/refactor.md` (predecessor-handoff-runtime-read section) — and any other generator template that references predecessor iteration.
   - Priority: low (single extra Glob call; the agent can usually figure this out, but it removes a small friction point).

3. **Document alternate path to field-type picker in evaluator browser-scenario prompts**.
   - Citing the evaluator reflection: "The faster path is `wce-config` (Sections list) then Edit on any section. Consider noting both paths so the evaluator doesn't attempt the content-type → section indirection first."
   - Recommended change: the evaluator browser-scenario template (or the migration-task-specific variant) should document both navigation paths and indicate which is faster.
   - Template path: `templates/evaluator/prompt.md` browser-scenario section.
   - Priority: low (task-specific; only fires on field-type picker tasks).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**Prescribed**: `refactors-replace` (weight 4), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).

**Reported applied** (generator handoff + session-010 narrative):

- `refactors-replace` — applied in full. All 11 files moved (not copied); zero matches in free directory for any of the 11 basenames; pro directory holds exactly 12 expected entries.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` — applied via two pre-migration audits (A4 + A7). Both returned zero action items, recorded explicitly rather than silently. The lesson's counter-examples clause (architectural change warrants escalation) did not engage because A7 surfaced no React-side filter.
- `predecessor-scaffolding-cleanup-at-contract-shift` — considered but did not fire (no TODO/FIXME marker, no conditional branch on YAML location, no test-fixture annotation discovered). Recorded as "considered, not fired" rather than silently omitted, per the lesson's explicit-acknowledgement clause.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — applied by NOT authoring any Playwright spec. Browser verification was the evaluator's responsibility via agent-browser against live Docker sites. The diff contains zero `tests/e2e/` changes.

**Code evidence confirms each self-report**:

- `refactors-replace`: `rg -F` sweep against the 11 basenames in the free directory returns zero matches (independently re-verified in this review). All 11 staged with `R100`. Pro directory ls confirms 12 entries.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral`: A4 and A7 grep outputs reproduced verbatim in the generator handoff. spec.md rows A4 and A7 updated to `Confirmed` with the exact commands cited.
- `predecessor-scaffolding-cleanup-at-contract-shift`: no diff against any predecessor scaffolding code (`AdminPages.php`, prevention diagram, `shortcode.yaml`) — there was nothing to clean up. The not-fired status is honest.
- `live-user-reproductions-belong-to-agent-browser-not-playwright`: `git diff` against `tests/e2e/` returns zero lines. The evaluator's six browser checkpoints are agent-browser screenshots, not Playwright specs.

All four prescribed lessons applied cleanly. None of the four were violated by the code; all four self-reports match the diff.

### Suggested Actions

No new lessons recommended — the four prescribed lessons applied cleanly; no new patterns surfaced that warrant codification.

No weight adjustments recommended. `refactors-replace` (weight 4) and `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) both behaved as core load-bearing disciplines for this task and the discipline held; no evidence to push either to 5. `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) behaved as established discipline and the no-action-needed outcome was the expected positive case. `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) did not fire here; its applicability remains task-specific (interim contracts) and the weight is appropriate.

No deprecation suggestions, summary rewrites, or merge suggestions arise from this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**Prompt effectiveness** (`ftc-5-1`'s `task-creation-result.md` intent vs execution):

The task-creation reasoning anticipated this task's load-bearing constraints accurately: the `refactors-replace` discipline, the dual-site agent-browser asymmetry, the `lint:config:field-types` chaining contract, and the In-Scope Override vs escalation asymmetry between A4 and A7. The generator's execution mirrored every intent point in turn:

- `git mv` (not `mv` + `git add`) was used — all 11 staged as `R100` renames.
- A4 and A7 audits were run before the moves, with the exact grep commands cited in the prompt.
- `package.json` was extended with `&&` chaining (not `;` or `&`) and the free directory placed first.
- `scripts/lint-config.js` was not modified (the out-of-scope script-shape refactor was avoided).
- `AdminPages.php` and the prevention diagram were not modified (the predecessor surface was preserved).
- No Playwright spec was authored.

The prompt's intent and the generator's execution diverged in zero documented places.

**Prompt issues**: One minor friction surfaced in the generator reflection (predecessor-iteration discovery via Glob). It's a generic template issue, not specific to `ftc-5-1` or `refactor.md`; addressed under Section 1's Prompt Improvement Recommendation #2.

**Template catalogue usage**: `generator/refactor.md` was the right structural backbone — the task's defining shape is "physically move 11 files and the old location MUST NOT contain them after." The six adaptations the task-creation reasoning layered on top (Predecessor Output section, Pre-Migration Audit section, In-Scope Override clause, Deletion List as Authorisation Contract, What Stays clause, lint:config extension guidance) all held up at execution time without modification. The Deletion List enumerating the 11 files with `tracked → git mv` annotations made the post-migration verification mechanical: `rg -F` each basename against the free dir, expect empty output. The What Stays clause's sanity counts (26 free / 12 pro post-migration) gave the generator a one-line `wc -l` verification that fired correctly.

**Validations accuracy**: `[type-check, lint, test, build, lint-config-field-types, browser]` was correct and complete. The two additions to the original `[type-check, lint, test, browser]` baseline — `build` (per `bundle-rebuild-precondition-for-typescript-regressions` weight 5) and `lint-config-field-types` (load-bearing post-migration check) — both fired correctly and caught what they were designed to catch. The exclusion of `php-test` (no PHP edits expected) was correct; the predecessor-output-integrity audit in Appendix A.4 caught the no-PHP-edits boundary independently. The dual-site agent-browser scenario surfaced the free/pro boundary correctness as designed.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| `ftc-5-1` | `templates/base/standard-pipeline.yaml` | 6 customisations (Predecessor Output + Pre-Migration Audit + In-Scope Override + Deletion List + What Stays + lint:config extension; plus 3 post-prompt-review tightenings) | None — all adaptations held; no structural deviations surfaced during execution |
| `ftc-5-review` | `templates/base/review-pipeline.yaml` | Phase 5-specific appendix (refactors-replace adherence, lint:config:field-types ergonomics, predecessor surface preservation, free/pro boundary correctness, 7-subsection Appendix A) | None observed in this review's execution |

### Pattern Observations

- **Customisation candidates** (templates that needed customisation in 2+ tasks across this and recent phases): None observed in a single-task phase. The six adaptations to `generator/refactor.md` were task-specific; they're not yet candidates for promotion to template-level patterns until at least one more task uses the same shape.
- **Context removal candidates**: None — no static context files were placed in `ftc-5-1`'s task folder per the "static context declined for canonical project files" pattern. The runtime-read discipline held; no unused context surfaced.
- **Optional step candidates**: None — the standard three-step pipeline (generator → evaluator → documentation) was applied as-is and all three steps had load-bearing work.
- **Handoff format candidates**: None — the handoff formats (generator-result, evaluator-result, documentation-result) all served their downstream consumers without ambiguity. The evaluator's per-field-type absent/present matrix was a particularly effective handoff pattern for asymmetric verification; if the kitchen-sink phases (8.1 / 8.2) need similar asymmetric verification, this pattern could be promoted to the evaluator template as a sub-pattern.

### Specific Recommendations

**Recommendation 1** (priority: medium)

- **Template**: `templates/evaluator/prompt.md` and `templates/review/phase-review.md`
- **Change**: Clarify the pre-commit vs post-commit distinction for `git log --follow` rename-detection audits. Pre-commit (evaluator timing): use `git diff --cached --name-status | rg '^R100'`. Post-commit (review timing): use `git log --follow`. The current prompts default to `git log --follow` which yields empty output pre-commit and requires interpretive judgment.
- **Evidence**: `ftc-5-1` evaluator reflection: "The current prompt's instruction to run `git log --follow` will always yield empty on a pre-commit evaluation and requires evaluator judgment to not misclassify it as broken history."
- **Rationale**: A new evaluator without prior experience would correctly classify this as PASS based on the prompt's guidance to look for rename evidence, but the path is more friction-laden than necessary. Naming the distinction inline removes the interpretive step.

**Recommendation 2** (priority: low)

- **Template**: `templates/generator/refactor.md` and other generator templates that reference predecessor iteration
- **Change**: When a predecessor task may have iterated (multiple `generator-result-*.md` files), include an explicit instruction: "Run `Glob 'tasks/<task-id>/handoffs/generator-result-*.md'` first to enumerate iterations, then read the latest." Replaces the implicit "read -2.md/-3.md if iteration happened" guidance with a concrete discovery step.
- **Evidence**: `ftc-5-1` generator reflection: friction "Glob needed to discover whether ftc-4-1 had multiple generator-result iterations before reading the right one" — recurs on any task with predecessor iteration uncertainty.
- **Rationale**: One extra tool call resolves the discovery loop. The cost is trivial and the friction-removal is durable across many future tasks.

**Recommendation 3** (priority: low)

- **Template**: `templates/evaluator/prompt.md` browser-scenario section (or the migration-specific variant where field-type picker browser-checks live)
- **Change**: Document both navigation paths to the field-type picker (`wce-config` → Edit section vs `wce-config-content-types` → content type → section). Note which is faster.
- **Evidence**: `ftc-5-1` evaluator reflection: "The faster path is wce-config (Sections list) then Edit on any section."
- **Rationale**: Task-specific friction removal. Only fires on field-type picker browser-check tasks but those are common in the field-type-coverage-audit spec (Phase 6 will need the same navigation).

---

## Phase 5-Specific Analyses

### Appendix A — Migration Verifications

#### A.1 Git-History Preservation Audit

Verdict: PASS.

Evidence:

- `git diff --name-status 5784ae0e~1..714e61f6 | rg '^R100'` shows all 11 files staged as `R100` (100% similarity), confirming `git mv` was used (no content drift, full rename detection).
- `git log --follow --oneline -5 site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` chains: `714e61f6 [ftc-5-1] → cef-1-1 → cev2-1-4 → cev2-1-2 → cev2-1-1`. Pre-migration history is fully reachable.
- Same `--follow` chain confirmed for `oembed.yaml` (chains to `cev2-1-4`) and `icon.yaml` (chains to `cev2-1-3`). Sample verification across multiple files; pattern is consistent.

No finding.

#### A.2 Old-Approach Removal Sweep

Verdict: PASS.

Evidence (independent re-run during this review):

```
for name in post-object taxonomy user menu address map location link icon block-padding oembed; do
  rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/ 2>/dev/null | head -1
done
```

Output: empty (all 11 names returned zero matches in the free directory).

Directory counts:

- `ls site/web/app/plugins/wp-component-editor/configs/field-types/ | wc -l` → 26 ✓
- `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/ | wc -l` → 12 ✓

Pro directory listing confirmed: 11 migrated YAMLs + `shortcode.yaml` (pre-existing).

No finding. The `refactors-replace` discipline's success signal (zero matches in the source directory) is achieved.

#### A.3 `lint:config:field-types` Dual-Directory Script Audit

Verdict: PASS.

Evidence:

`package.json` line 18 (verbatim):

```
"lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types && node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor-pro/configs/field-types"
```

- Free directory path present (first): ✓
- Pro directory path present (second): ✓
- Separator: `&&` (not `;` and not `&`): ✓
- No extra paths or flags: ✓

Live re-run during this review:

```
26 files checked, 26 passed, 0 failed
12 files checked, 12 passed, 0 failed
```

Two distinct invocations visible in the output (the 26-file count from the free directory followed by the 12-file count from the pro directory). `scripts/lint-config.js` itself has zero diff over the Phase 5 commit range — the script was not extended to accept multiple paths or a glob argument. The contract was achieved at the package-script level, exactly per the prompt.

No finding.

#### A.4 Predecessor Output Integrity Regression Check

Verdict: PASS.

Evidence: `git diff 5784ae0e~1..714e61f6 -- site/web/app/plugins/wp-component-editor/includes/AdminPages.php scripts/lint-config.js .context/praxis/diagrams/architecture/field-type-addition-surface.md site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` → 0 lines (no diff on any of the four files).

Independent name-based verification (per `handoff-runtime-read` weight 5 — locate by name, not by line number):

- `loadFieldTypes()` — present at AdminPages.php:468, still sweeps free unconditionally then pro conditional on `isPremiumPluginActive()` (lines 475–503).
- `scanFieldTypesDirectory()` — present at line 557, still returns the `['results', 'errors']` tuple.
- `renderFieldTypeLoadErrors()` — present (referenced at line 484 and called from the hook).
- `$fieldTypeLoadErrors` instance property — present (initialised at line 486; populated at lines 493–494, 505–506, 521–525).
- `isPremiumPluginActive()` — present at line 679, returns the `is_plugin_active(...)` call.

Prevention diagram `S5_pro` node verified intact:

```
S5_pro["Premium field type:
premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory.
Validate against field-type.schema.json
(npm run lint:config:field-types)"]
```

No finding. Phase 5 was data-only; the predecessor surface is untouched.

#### A.5 Cross-Plugin Sweep Runtime Audit

Verdict: PASS.

Evidence:

- `loadFieldTypes()` at AdminPages.php:468 reads `$freeDir = $this->getFieldTypesDirectory()` and `$premiumDir = $this->getPremiumFieldTypesDirectory()`.
- The free-directory sweep (`scanFieldTypesDirectory($freeDir, $validator)`) is unconditional (line 491).
- The pro-directory sweep (`scanFieldTypesDirectory($premiumDir, $validator)`) is conditional on `$premiumActive` (line 497–503).
- The merge logic at lines 510–527 preserves the existing collision-warning channel (`emitCollisionWarning`) and adds an envelope-channel collision record.

Directory state matches loader expectations:

- Free directory: 26 YAMLs (matches the `26 files checked` lint output for `$freeDir`).
- Pro directory: 12 YAMLs (matches the `12 files checked` lint output for `$premiumDir`).

The loader's sweep targets exist on disk with the expected file distribution. No directory-path mismatch (which would be a Critical finding).

No finding.

#### A.6 Spec Acceptance Closure (AC #6)

Verdict: MET.

AC #6 from spec.md:

> "All 11 premium field-type YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) live in `wp-component-editor-pro/configs/field-types/`. Verified via `ls` AND via agent-browser (absent from free picker, present from premium picker)."

Sub-element evidence:

1. **`ls` verification**: pro directory contains all 11 named files plus `shortcode.yaml` = 12 entries. ✓
2. **Free-site agent-browser (negative)**: evaluator Scenario A. Per-field-type matrix shows all 11 ABSENT plus `shortcode` ABSENT (sanity check). Premium category buttons (`Compound`, `Icon`, `WordPress Relational`) also absent. No admin-notice errors. Screenshots at `.context/.../ftc-5-1/handoffs/screenshots/free-picker-absence.png` and `free-no-notices.png`. ✓
3. **Premium-site agent-browser (positive)**: evaluator Scenario B. Per-field-type matrix shows all 11 PRESENT plus `shortcode` PRESENT. All 38 picker buttons enumerated (26 free + 12 premium). All four expected category buttons present. No admin-notice errors. Screenshots at `premium-picker-presence.png` and `premium-no-notices.png`. ✓

All three sub-elements pass. AC #6: MET.

#### A.7 Spec Assumptions A4 + A7 Status Update

Verdict: PASS.

Evidence (`git diff 5784ae0e~1..714e61f6 -- .context/praxis/specs/field-type-coverage-audit/spec.md`):

**A4**:

Before:
> A4 | No test/fixture hardcodes the 11 misplaced premium YAML paths | Assumed (medium confidence) | Pending | Phase 5 iter-1 | `rg -F "wp-component-editor/configs/field-types/post-object"` (and 10 others) across `tests/`, `src/`, `cli/` | project-plan.md

After:
> A4 | No test/fixture hardcodes the 11 misplaced premium YAML paths | Assumed (medium confidence) | **Confirmed** | **Phase 5 (ftc-5-1)** | `rg -F "configs/field-types/"` across `tests/`, `src/`, `cli/`, `scripts/`, `site/web/app/plugins/` (pre-migration audit); secondary sweep with specific 11 filenames across all search roots (all returned zero hits) | **Zero production-code hits to any of the 11 specific filenames. Generic directory references (JSDoc, schema descriptions, comments) are location-independent. PHP loader paths in AdminPages.php are correct (they sweep both directories). No In-Scope Override fixes required; assumption held.**

- `Current Status`: `Confirmed` ✓
- `Validated When`: `Phase 5 (ftc-5-1)` ✓
- `Validation Method`: cites both primary grep (5 root paths) and secondary per-filename sweep ✓
- `Outcome`: one-sentence (multi-clause) confirmation incorporating concrete evidence ✓

**A7**:

Before:
> A7 | No React-side feature-flag filter surfaces premium field types beyond YAML discovery | Assumed (medium confidence) | Pending | Phase 5 iter-1 | `rg -F "fieldTypes" src/admin/` for any filtering logic | project-plan.md

After:
> A7 | No React-side feature-flag filter surfaces premium field types beyond YAML discovery | Assumed (medium confidence) | **Confirmed** | **Phase 5 (ftc-5-1)** | `rg -F "fieldTypes" src/admin/` (pre-migration audit) | **No React-side filter logic gates premium field types. The picker UI consumes whatever the PHP loader provides via bootstrapped data. YAML migration alone is sufficient; no React-layer update required.**

- `Current Status`: `Confirmed` ✓
- `Validated When`: `Phase 5 (ftc-5-1)` ✓
- `Validation Method`: cites the exact grep command ✓
- `Outcome`: one-sentence confirmation incorporating concrete evidence ✓

Both rows resolved cleanly with zero action items, matching the generator's pre-migration audit results and the evaluator's independent re-verification.

No finding.

---

## Recommendation: APPROVE

Phase 5's deliverable is correct, complete, and clean. All Phase 5-specific concerns verified PASS: refactors-replace adherence (zero matches in source dir post-migration, all 11 staged as R100); lint:config:field-types ergonomics (correct `&&` chain, both directories scanned, scripts/lint-config.js untouched); predecessor surface preservation (zero diff on AdminPages.php, scripts/lint-config.js, prevention diagram, shortcode.yaml); free/pro boundary correctness via asymmetric dual-site verification (free Scenario A: 11 absent + premium categories absent + no notices; premium Scenario B: 12 present + all categories present + no notices).

All five mechanical gates ran green during this review (type-check, lint, 2035 tests, build with 3042 modules, dual-directory `lint:config:field-types` with 38 YAMLs checked). The asymmetric agent-browser scenario in the evaluator handoff documents both required verifications with explicit per-field-type matrices and screenshots. Spec acceptance criterion #6 is MET. Spec assumptions A4 and A7 transitioned `Pending` → `Confirmed` correctly. All four prescribed lessons applied as designed; the self-reports match the code evidence.

No findings of any severity. No suggested actions on lessons. Three low/medium template-catalogue recommendations were surfaced from the process reflections (clarify pre-commit vs post-commit git-history check semantics in evaluator + review templates; add Glob hint for predecessor-iteration discovery in generator templates; document the alternate navigation path to the field-type picker in browser-scenario templates) — these are improvements for future tasks, not blockers for Phase 5.

Phase 5 closes cleanly. Phase 6 (`ftc-6-1` — Author `global-section.yaml` in pro plugin) is unblocked.
