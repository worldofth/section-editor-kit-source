# Code Review: config-editor-fixes - Phase 4: Fix drift (Phase 3 audit findings)

## Summary

Phase 4 closed the seven findings catalogued in `findings.md` (DL-1, DL-2, DL-3, DL-4, SD-1, SD-2a-by-consequence, SD-2b) across five sequential implementation tasks plus the review. The commits are tight: each task touched only what its scope required, the `ConfigTransformer.php` diff remains coherent after four independent edits, and every prior fix survived regression inspection through to HEAD. All validations are green (type-check, lint, 1540 JS/TS tests, build, 323 PHP tests, `lint:config` 10/10, `lint:config:field-types` 38/38). Browser round-trip on `showcase.yaml` confirms zero `{  }` in output and all four DL items resolved; SD-2a dissolved as predicted once DL-4 was fixed.

Two tasks carried design decisions worth flagging for the human. cef-4-3 picked `category: Text` for `hidden.yaml` (the only plausible canonical category — see Code Findings L2). cef-4-5 picked Shape (a) — the `Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE` serialiser flag — after documenting the trace for all three candidate shapes and articulating why (a) preserves the "required property" schema comment and fixes every empty-array site uniformly. Both decisions are sound; the cef-4-5 reasoning is the more consequential and is the main surface the human-decision step should weigh.

The only code finding of note is a **Medium**: `spec.md`'s Assumption Validation Log still shows row A2 ("Phase 4 scope is a handful of transformer patches, not systemic") as `Pending` even though Phase 4 is now complete. A2 was effectively validated by the phase's execution (five surgical patches, no architectural change). The log needs a small edit. This is the exact finding the review template calls out for assumption-log drift.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` | +45/-12 across four task boundaries (children two-shape handling, `multiple` key rename, hidden type-specific base write + load case, select key-order reorder) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` | +2/-2 — `DUMP_EMPTY_ARRAY_AS_SEQUENCE` flag added to `writeFile()` and `duplicateFile()` | PASS |
| `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` | +8 — `childrenSections` hidden field declaration | PASS |
| `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml` | New file, 30 lines — four form controls | PASS |
| `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` | +149 — 7 new regression tests (2 for DL-1/-4, 2 for DL-3, 3 for SD-2b) | PASS |
| `src/lib/sectionsDataLayer.ts` | +6/-2 — children reconciliation preserves current value when `sections:[]` | PASS |
| `site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` | Rebuilt by cef-4-1 and cef-4-3; no src/ changes in other tasks so dist stable after | PASS |

No unrelated refactors observed. No dead code introduced. Helper consistency verified: `setIfPresent`, `setEditorOpt`, `setBoolOpt`, `setStringOpt`, `stripId`/`stripIds`, `generateId` are used identically to the pre-Phase-4 pattern.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | ESLint clean |
| Tests | PASS | 92 files, 1540 tests |
| Build | PASS | 31 assets, built in ~2s |
| PHP tests | PASS | 323 tests, 1116 assertions — includes 7 new Phase-4 regression tests |
| lint:config | PASS | 8 block + 2 post-type |
| lint:config:field-types | PASS | 38 files — `hidden.yaml` included |

## What's Good

- **Sweep discipline under `fix-all-errors` held through three applications.** cef-4-1 did not stop at the inline-object fix — it traced through reconciliation and discovered `childrenSections` would drop into `lostValues`, adding it to `children.yaml` as `type: hidden`. cef-4-4 inspected every other option-bearing case (`radio`, `checkbox`, `button-group`, `color`, `icon`, `block-padding`, `link`) and documented per-case findings. cef-4-5 catalogued all five empty-array sites in `buildNestedFieldsForConfig` and confirmed `tab`/`sections`/`children` were already guarded before committing to the serialiser-level fix. The sweep tables in the generator handoffs are high-signal.
- **Cross-task regression discipline held.** Every subsequent task's evaluator ran an explicit prior-fix regression check against the live round-trip; no fix regressed. This is the strongest evidence possible given the sequential-on-same-file shape of the phase.
- **Load/save symmetry reasoning was made explicit.** cef-4-3's three-layer binding trace (YAML key → hidden.yaml handle → load path → reconciliation branch → save path) and cef-4-5's load-path symmetry audit are precisely the reasoning the `reconciliation-awareness` lesson prescribes, visible in the handoffs rather than claimed.
- **Symfony flag verified empirically.** cef-4-5 ran `docker exec wce_php_cli php -r '…'` to confirm `DUMP_EMPTY_ARRAY_AS_SEQUENCE` (value 1024) exists in the installed version and produces `fields: []` before committing. Not a guess.
- **Test coverage matches the risk surface.** DL-1 has a mixed handle/inline test (`test_children_field_mixed_handle_and_inline_sections_round_trip`) — the strongest possible backward-compat guard. SD-2b has three tests covering repeater, tabs, and top-level empty arrays. DL-3 has value-present and value-absent tests.
- **No barrel files added; no dead code.** Confirmed by inspection.
- **ConfigTransformer.php remains coherent after four independent edits.** The `case` branches in `buildTypeOptionsForConfig` and `buildNestedFieldsForConfig` use identical style (switch on `$type`, helper calls, assignment guards). The hidden-type base-level write at line 188 sits cleanly between the base properties and the `triggersPreviewRefresh` block. The new children branch handlers (load and save) both document the two-shape semantics in matching comments.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. No data loss is present. No type safety violation. No missing error handling at a system boundary. No logic error surfaced by inspection of the diff or the round-trip evidence.

### Medium (M)

**M1: Assumption Validation Log row A2 still shows `Pending` despite Phase 4 being complete.**

`spec.md` line 48:
```
| A2 | Phase 4 scope is a handful of transformer patches, not systemic | Assumed (medium confidence) | Pending | - | - | - |
```

The template explicitly calls this out as a Medium finding: "If this phase validated (or invalidated) any assumption listed in spec.md's Assumption Validation Log, confirm the log has been updated. An unchanged 'Pending' row for a now-validated assumption is a finding."

Phase 4 was exactly five targeted transformer/serialiser patches, no architectural change, no new infrastructure. A2 is validated. Suggested update:

```
| A2 | Phase 4 scope is a handful of transformer patches, not systemic | Assumed (medium confidence) | Confirmed | 2026-04-16 | Phase 4 implementation (cef-4-1..5) | Five surgical patches closed all seven findings: two case-branch updates and one reconciliation guard (cef-4-1), two key renames (cef-4-2), one field-type YAML + two transformer cases (cef-4-3), one case reorder (cef-4-4), one serialiser flag (cef-4-5). No architectural changes. |
```

Fix scope: single-line edit to `spec.md`. Not a code change.

### Low (L)

**L1: `select` case load path in `unflattenTypeOptionsToEditor` retains the pre-cef-4-4 key append order.**

cef-4-4 reordered the save-path append order in `buildTypeOptionsForConfig` `case 'select'` (lines 364–372) to `options → display → searchable → multiple`. The load-path `case 'select'` in `unflattenTypeOptionsToEditor` (lines 801–808) still appends in the old order `multiple → display → searchable → options`.

This is cosmetic and harmless: the load path writes into `$values`, which is an intermediate PHP array never serialised to YAML. The editor reads keys by name, not by insertion order. No functional impact. But in the spirit of "after four independent edits, does the file remain coherent", mirroring the save-path order on the load side would remove a paper mismatch that future readers could treat as intentional. Optional.

**L2: `category: Text` for `hidden.yaml` is the only canonical choice available but deserves a note.**

cef-4-3 assigned `category: Text`. The handoff explains: hidden fields carry a single scalar string value, `Text` is the most analogous existing category, and no canonical "Internal" or "Structural" category exists. The `spec-category-assumption-verification` lesson applies indirectly here — the generator did not invent a new category; it picked the best existing one and documented the rationale. There's no finding here against the generator's decision. The note is only: if the field-type picker will eventually gain an "Internal / structural" category (this matches A3 and the Phase-5 pattern around `child-section.yaml` being excluded from pickers), `hidden.yaml`'s category assignment should be revisited then.

**L3: Process-reflection friction on `grep` alias is a recurring theme across Phase 4.**

cef-4-2, cef-4-3, cef-4-4, cef-4-5 each mention the `grep` → `rp` alias biting at least once. The CLAUDE.md notes this, but ad-hoc bash `grep` invocations still slip in. Template improvement candidate (see Section 3).

### Process Observations

#### Common Friction Points

- **`grep` alias collision** — present in ~4 of 10 process-reflection files across the phase. Always a quick recovery (switch to `rg`), but repeated. Candidate for bolding in generator/evaluator templates, or adding a "no ad-hoc grep" reminder near the cross-cutting grep section.
- **Deep architectural tracing required before the fix was visible** — cef-4-1 generator reflection explicitly calls out the third-level fix (children.yaml `childrenSections` declaration) as unanticipated by the prompt. This is not a prompt flaw per se; the fix was discoverable only through reconciliation tracing, which is what `reconciliation-awareness` prescribes. Worth acknowledging rather than eliminating.
- **Source-convention ambiguity** (cef-4-4 generator) — the prompt cited `fontSize` as the ordering target, but other select fields had different orders. Generator had to read the full set before concluding "no single order preserves all three without cosmetic drift." Acceptable discovery cost; prompt could pre-list the affected fields in future ordering tasks.
- **`rg` regex escape for literal braces** (cef-4-5 generator) — `rg "{  }"` fails regex parse. Fix is `-F` flag. Documented in the process reflection; minor.
- **`agent-browser` wait chaining dispatched to background** (cef-4-3 evaluator) — `wait --load networkidle && snapshot -i` got dispatched as a background task. Splitting into two Bash calls avoids it.

#### Effective Patterns

- **Predecessor-handoff runtime read**: every Phase 4 generator read the prior task's `generator-result-*.md` at runtime rather than relying on the task-creation-time frozen line numbers. This was critical because four of five tasks touched the same 100-line window in `ConfigTransformer.php`. Every reflection reports "no line-number hunting" as a clean-run highlight. Strong candidate for pattern promotion.
- **Docker preflight (`make ps` / `make up` / `make isAccessible`)** was clean in every evaluator reflection. The preflight is cheap and catches a class of "container down" errors early.
- **Sweep tables in generator handoffs** (cef-4-4 select vs. sibling cases, cef-4-5 `buildNestedFieldsForConfig` call-site catalogue) make the `fix-all-errors` discipline visible and auditable. Worth making this table shape a template recommendation.

#### Prompt Improvement Recommendations

See Section 3 — Template Catalogue Recommendations. The recommendations there translate these observations into specific template edits.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Applied (self-report) | Code evidence |
|------|-----------|----------------------|---------------|
| cef-4-1 | `fix-all-errors`, `reconciliation-awareness` | Both, narrated | Confirmed — added `childrenSections: hidden` to children.yaml after tracing; both PHP + React + YAML changes landed together |
| cef-4-2 | `reconciliation-awareness` | Applied (end-to-end trace documented) | Confirmed — two-line rename, full path verified |
| cef-4-3 | `reconciliation-awareness` | Applied (verify-then-fix with explicit trace) | Confirmed — load-path case + save-path type-specific base write + form-control declaration all aligned on `value` handle |
| cef-4-4 | `fix-all-errors`, `reconciliation-awareness` | Both (sibling-case sweep table) | Confirmed — table in handoff enumerates `radio`/`checkbox`/`button-group`/`color`/`icon`/`block-padding`/`link` and justifies why only `select` needed the fix |
| cef-4-5 | `fix-all-errors` | Applied (full call-site catalogue) | Confirmed — five empty-array sites enumerated, three shapes traced for round-trip symmetry, chosen shape justified against the "required property" code comment |

No lesson was claimed-but-not-applied. No non-prescribed lesson was clearly violated. The application evidence is particularly strong in cef-4-4 and cef-4-5 — sweep tables embedded directly in the handoffs are the strongest form of the "I checked everything in scope" signal this review has seen.

`out-of-scope-validation` was not prescribed on any Phase-4 task but was held implicitly in every one. cef-4-1 evaluator explicitly noted DL-2/DL-3/SD-1 drifts visible in the diff but correctly classified them as expected behaviour belonging to later tasks, not as violations. `refactors-replace` was not prescribed on cef-4-2 but its spirit held — the `childrenMultiple` key was renamed and every reference updated; no parallel old/new path was preserved.

### Suggested Actions

**Weight adjustment: `fix-all-errors` — increase from 2 to 3.**

This lesson has now been applied with code evidence in three of the last five implementation tasks (cef-4-1, cef-4-4, cef-4-5). The sweep-table shape (catalogue siblings / call-sites / candidate locations, document why each is or is not affected) is becoming the visible signature of the lesson and is producing durable artifacts (handoffs, test additions). The weight-3 threshold in the scale is "established" — this matches the current evidence.

**Weight adjustment: `reconciliation-awareness` — hold at 4, but expand the summary slightly.**

Weight is already at 4 ("core"). Applied in three Phase-4 tasks; discovered the third-level fix in cef-4-1 that the prompt did not anticipate (the `childrenSections` hidden-field declaration). The current summary names the failure mode ("silent data loss at save time") but could additionally name the remediation signature ("trace PHP load → React reconciliation → PHP save end-to-end; declare a hidden form field for any key the transformer reads from $values that is not user-facing"). That's a one-sentence clarification to the summary, not a new lesson.

**New lesson candidate (weight 1, emerging): `handoff-runtime-read`.**

Summary: "When a task's context includes completed predecessors that modified the same file, the generator must re-read the predecessor's generator-result at runtime rather than relying on line numbers frozen at task-creation time. Line numbers shift across sequential edits; handoffs are authoritative."

Origin: four of five Phase 4 tasks would have had mis-located edits without this pattern. All four reflections report the pattern working cleanly, which is what "emerging" looks like. Promote to 2 if it recurs in Phase 5.

**New lesson candidate (weight 1, emerging): `sweep-table-in-handoff`.**

Summary: "When applying `fix-all-errors`, embed a sweep table in the generator handoff enumerating every candidate site and the disposition for each. This makes sweep discipline auditable and prevents post-hoc 'I checked, trust me' claims."

Origin: cef-4-4's sibling-case table and cef-4-5's call-site catalogue. Both tables made the reviews straightforward. Candidate for promotion to a composable sub-pattern of `fix-all-errors` rather than a standalone lesson if it recurs.

**No deprecation suggestions.** All prescribed lessons earned their prescriptions in this phase.

**No merge suggestions.** Lessons are cleanly separated (fix-all-errors = breadth discipline; reconciliation-awareness = depth discipline; refactors-replace = removal discipline; out-of-scope-validation = restraint discipline).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

All five Phase-4 implementation tasks had `task-creation-result.md` handoffs with detailed reasoning. Mapping intent against execution:

- **cef-4-1 (coordinated DL-1 + DL-4 fix)**: Author bundled two findings because of shared root cause (React reconciliation of `children` fields). Execution discovered a *third* coordinated change (children.yaml `childrenSections` declaration) through reconciliation tracing. The task's `lessons` array included `fix-all-errors` precisely to license this third fix. Prompt effectiveness: high. Prompt shape — bundled findings with sweep-discipline lesson prescribed — worked exactly as intended. Template selection: `generator/general.md` was correct.
- **cef-4-2 (single-key rename)**: Author framed it as "two single-line edits"; execution confirmed exactly that. Trivially correct. `php-evaluator.md` was the right evaluator choice (no type-check/lint/build needed since no TS changes).
- **cef-4-3 (new field-type YAML + transformer cases)**: Author used `generator/add-field-type-yaml.md`. Execution followed the verify-then-fix procedure, discovered Layer 2 (HiddenField + registration) was already complete from cef-4-1, and proceeded to Layer 1 (YAML creation) and Layer 3 (two transformer cases). The default evaluator (`evaluator/prompt.md`) was correct because TS tests were in scope for the HiddenField component test file (and existed — see `HiddenField.test.tsx`).
- **cef-4-4 (key-order reorder)**: Author framed it as a mechanical reorder; execution added a sibling-case sweep even though not strictly required. `php-evaluator.md` was correct.
- **cef-4-5 (design-decision task)**: Author intentionally did *not* pre-specify the shape; the task was framed as "choose between three shapes and apply it". Execution documented the trace for all three, chose Shape (a), and added three regression tests. `requires_human_review: true` was set correctly at task creation. `php-evaluator.md` was correct.

Prompt effectiveness was high across all five. Validations arrays matched the actual technology footprint.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-4-1 | standard-pipeline | coordinated-fix framing + sweep-discipline lesson | none structural |
| cef-4-2 | standard-pipeline | single-key-rename shape | none |
| cef-4-3 | standard-pipeline | `add-field-type-yaml.md` advisory + verify-then-fix procedure for transformer | none |
| cef-4-4 | standard-pipeline | ordering-fix shape + prescribed output order | none |
| cef-4-5 | standard-pipeline | `requires_human_review: true` + three-shape dispatch | none |

### Pattern Observations

- **Customisation candidate (coordinated multi-finding)**: cef-4-1 manually embedded `fix-all-errors` discipline because it bundled DL-1 + DL-4. Worth making a standalone template variant. See Recommendation 1.
- **Customisation candidate (predecessor handoff runtime read)**: four of five tasks had to re-read predecessor handoffs for accurate line numbers. Currently happens by chance. Worth making it an explicit step. See Recommendation 2.
- **Customisation candidate (synthetic-test-required)**: cef-4-5's three PHPUnit tests were synthetic — the bug's natural site was already fixed (repeater/tabs empty-fields cases guarded), so the regression guard required constructing a test case from scratch. This pattern will recur any time a sibling fix eliminates the natural fixture. See Recommendation 3.
- **Context-removal candidate**: none observed. Every context file listed in each task's index.yaml was used.
- **Optional-step candidate**: none observed. No pipeline steps were skipped.
- **Handoff format candidate (sweep table)**: positive signal, not a problem. The sweep tables in cef-4-4 and cef-4-5 handoffs were load-bearing for this review's verification. Worth making an explicit sub-section in the generator handoff template. See Recommendation 4.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: new file `templates/generator/coordinated-fix.md` (or a coordinated-fix variant section in `generator/general.md`)
- **Change**: define a task shape for "bundle multiple findings that share a root cause". Prescribe `fix-all-errors` as a required lesson. Require a sweep table in the handoff. Require the generator to name every finding in scope and state which single change closes each.
- **Evidence**: cef-4-1 bundled DL-1 + DL-4 manually; the task author embedded sweep discipline ad hoc via the `lessons` array. The pattern will recur whenever an audit clusters findings by root cause (and Phase 3 audits do exactly that).
- **Rationale**: codifies the pattern that worked in cef-4-1 so future task authors don't re-invent it.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/general.md`
- **Change**: add a standard step "If this task has completed predecessors that modified the same file, read `{spec_path}/tasks/{predecessor-id}/handoffs/generator-result-*.md` before making any edits. Line numbers in the task prompt reflect task-creation-time state and may have shifted."
- **Evidence**: cef-4-2, cef-4-3, cef-4-4, cef-4-5 all did this correctly at runtime; cef-4-1 set the precedent. Four-of-five is a strong recurrence signal. Also applies to Phase 1 → Phase 4 file references.
- **Rationale**: removes the coincidence of generators "happening to" read predecessor handoffs. Makes the pattern a named step.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` (or a note added to the `audit` / phase-follow-up pattern)
- **Change**: add a note — "When a prior fix has already eliminated the natural site of the bug you're addressing (e.g., a predecessor guarded the loop that the audit's proof-case exercised), the regression test must be constructed synthetically. State in the handoff that the test is synthetic and name the PHP/editor layer the synthetic fixture exercises."
- **Evidence**: cef-4-5. The `tabs`/`repeater` empty-array path was already guarded by `buildNestedFieldsForConfig`; the `{  }` serialiser bug remained at the `Yaml::dump` layer. The three regression tests exercise `editorToConfig → transformFieldsToConfig([])` plus `Yaml::dump` directly — not a round-trip from fixture YAML.
- **Rationale**: surfaces the tradeoff explicitly so future task authors know when to prepare the generator for synthetic test construction.

**Recommendation 4** (priority: low)
- **Template**: `templates/handoff/generator-result.md` (or the generator prompt's output-format section)
- **Change**: add an optional "Sweep Table" sub-section for tasks where `fix-all-errors` is a prescribed lesson. Specify the table columns (candidate-site, decision, reason).
- **Evidence**: cef-4-4 and cef-4-5 both produced tables that made review verification trivial. The cef-4-1 sweep was narrated in prose; would have been crisper as a table.
- **Rationale**: formalises the emerging pattern, makes sweep discipline auditable by structure rather than by careful reading.

**Recommendation 5** (priority: low)
- **Template**: `templates/generator/general.md` and `templates/evaluator/*.md`
- **Change**: bolden or box the "`grep` is aliased to `rp` in zsh — use `rg` for all search" notice. Add a "use `rg -F` for literal braces or other regex metacharacters" sub-note.
- **Evidence**: four of ten Phase-4 process reflections mention the alias biting once. Literal-brace escape issue observed in cef-4-5.
- **Rationale**: these are recurring micro-frictions across multiple specs (see past reviews as well). Small template-level fix.

**Recommendation 6** (priority: low)
- **Template**: `templates/evaluator/php-evaluator.md` vs default `evaluator/prompt.md` selection rule
- **Change**: tighten the selection rule. Current rule (per `composition-diagram.md`): "`php-evaluator.md` when validations exclude type-check/lint/build, otherwise default". Phase 4 applied this correctly (cef-4-2, cef-4-4, cef-4-5 → `php-evaluator.md`; cef-4-1, cef-4-3 → default because TS tests were in scope). Rule held. No change needed; noted here only to confirm the selection logic is sound.
- **Evidence**: Phase 4 is the first phase where this rule was applied at scale. Every selection matched the actual test footprint.
- **Rationale**: no action needed; recorded for next pause.

### Note on Phase-5 Template-Catalogue Reach

Phase 3 produced `templates/generator/audit.md` and `templates/generator/audit-procedure-template.md`. Phase 4 is implementation, so neither applies directly. Phase 5's cef-5-1 (spike) is the first opportunity to test the audit template's reach beyond Phase 3 — worth revisiting in the next pause.

---

## Recommendation: APPROVE

Phase 4 is clean. All five implementation tasks passed on first iteration. Every prior fix survived regression inspection through to HEAD. All validations are green. The cef-4-5 design decision is well-reasoned and the review can surface the `requires_human_review: true` flag on that task to the human-decision step so the human confirms the Shape (a) choice. The M1 assumption-log drift is a one-line fix to `spec.md` and is not a blocker.

Findings for the human-decision step:

- **Code**: M1 (spec.md Assumption Validation Log A2) — 1-line markdown edit. Low remediation cost.
- **Lessons**: `fix-all-errors` weight 2 → 3. Consider two new emerging lessons: `handoff-runtime-read`, `sweep-table-in-handoff`.
- **Templates**: Recommendations 1–6 above; R1, R2, R4 are the highest-signal.

Re-review is not necessary if the human accepts M1 as a markdown-only edit. If the human wants the lesson weight change and the R1/R2 template edits also made in review-fix, those are likewise small edits that don't warrant re-review.

The cef-4-5 human-decision confirmation is the load-bearing step. The Shape (a) reasoning in the generator handoff is complete and specific; the review finds no reason to challenge it.
