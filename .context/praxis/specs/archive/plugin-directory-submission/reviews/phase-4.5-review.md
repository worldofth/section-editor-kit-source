# Code Review: plugin-directory-submission - Phase 4.5: Review Fix: Config-editor save preserves unknown top-level keys

## Summary

Sub-phase 4.5 has one implementation task, pds-4.5-1, landed as monorepo commit `302abf75` and docs-site commit `41e9cb4`. It fixes data loss in the free plugin's config editor. Before the fix, a section or post-type config with any top-level key the editor had no field for lost every value on save. `HiddenInput.tsx` posted the `{ $sekWrapper, values, lostValues }` wrapper, and `ConfigTransformer::editorToConfig()` read it as a flat record and wrote `fields: []` and nothing else.

The generator found a second layer the task brief had not named. Both transformer directions were key whitelists. `configToEditor()` never passed an unknown top-level key to the editor, and `editorToConfig()` never wrote one back, so an unknown key was deleted on the next save whatever the payload shape.

The fix is at the boundary and replaces the old behaviour:

- `editorToConfig()` unwraps the payload once, in the private `unwrapEditorPayload()`. The `$sekWrapper === true` sentinel is the only discriminator.
- The duplicated section and content-type blocks are merged into one path.
- `preserveUntransformedKeys()` writes every unconsumed top-level `values` key and every top-level orphan back under its own key, unchanged. A key in `values`, or one the transform already wrote, wins over a same-named orphan. `_filePath` never reaches the YAML.
- `configToEditor()` passes untransformed top-level keys through to the editor.
- The section editor gains an `Image` field.
- `config-editor.mdx` documents the Inactive Fields behaviour.

The review probed the full preservation domain through the real save path: `ConfigFormHandler::handleSubmission()`, then `ConfigFileManager::writeFile()` to disk, then `readFile()`. Every cell passed. The review re-ran the reversion proof on a scratch copy of the plugin and ran the full regression set. It found no defect in the top-level fix.

There are four findings, one Medium and three Low:

- **M1:** the routed sibling defect. Unknown keys inside a field config are still silently deleted on save.
- **L1 to L3:** a docs claim with unstated exceptions, an inaccurate code comment and test name, and a stale "uncommitted" line in session-024.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php` | +179/-48 | PASS. One unwrap boundary; key-set constants; merged section/content-type paths; passthrough on load; preservation on save. One inaccurate comment (L2). |
| `site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` | +8/-3 | PASS. The `phpcs:ignore` reason was rewritten and is true again (the input is no longer "rebuilt from a key whitelist"). |
| `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` | +9/-0 | PASS. `Image` text field after Icon, with a why-comment. |
| `site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php` | +178/-0 | PASS. 7 cases. One test name is inaccurate (L2). |
| `site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php` | +210/-0 | PASS. Wrapped-payload handler cases plus a 2-case real-YAML round trip driven from `AdminPages::renderEditPage()`'s own output. |
| `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` | +31/-0 | PASS |
| `src/test/testUtils.ts` | +29/-0 | PASS. One shared `SECTION_CONFIG_EDITOR_FIELDS` mirror replaces an inline copy. |
| `src/lib/sectionsDataLayer.test.ts` | +37/-15 | PASS |
| `src/components/HiddenInput.test.tsx` | +52/-5 | PASS |
| `docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo, `41e9cb4`) | +8/-2 | WARN. "Written back unchanged" has unstated exceptions (L1). |
| `.context/praxis/specs/plugin-directory-submission/progress/session-023.md` | +1/-1 | PASS. `[pds-4-review → pds-4.5-1]` flipped to `(closed: pds-4.5-1)`. |
| `.context/praxis/specs/plugin-directory-submission/progress/session-024.md`, `progress/index.yaml`, `tasks/index.yaml` | +69/-4 | PASS, with one stale line (L3). |
| `tasks/pds-4.5-1/handoffs/*` (handoffs, live evidence, reflections) | +496/-1, 1 PNG | PASS |

**Out-of-pipeline-commit sweep:**

- Monorepo: `git log --oneline 302abf75~1..HEAD | rg -v '\[pds-'` printed nothing. The range holds 1 commit.
- docs-site: `git -C docs-site log --oneline 91e5e9c..HEAD | rg -v '\[pds-'` printed nothing. `91e5e9c` is the pds-4-review docs commit; the range holds 1 commit, `41e9cb4 [pds-4.5-1]`.
- marketing-site: no commits after `1c50813 [ms-review-full]`, which predates this spec's phase 4.5.

All three sweeps are empty, so there is no unreviewed phase material.

## Validation Results

All runs below are the reviewer's own. They ran one at a time from one script, each redirected to a log with `$?` read directly. Logs are in the session scratchpad under `pds45r/gates/`.

| Check | Status | Notes |
|-------|--------|-------|
| `make test` (free suite) | PASS | 817 tests, 4751 assertions, 1 skipped (baseline 805 + 12 new) |
| `make test` (premium suite) | PASS | 317 tests, 1659 assertions |
| `make check-pot` | PASS | Both `.pot` files up to date |
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test -- --run`) | PASS | 136 files, 2247 tests (baseline 2244 + 3 new) |
| Build (`npm run build:free`) | PASS | exit 0 |
| Build (`npm run build:premium`) | PASS | exit 0 |
| Playwright `spot-check-free` (`--output test-results/pds-4.5-review/free`) | PASS | 25 passed, 2 skipped (baseline) |
| Playwright `spot-check-premium` (`--output test-results/pds-4.5-review/premium`), run after free exited | PASS | 33 passed, first run. The evaluator's `mass-migration-admin.spec.ts:194` flake did not recur. |
| `npm run package:free` | PASS | exit 0. 410 files, 473 ZIP entries, sha256 `b201cde7…`. Release-input git status unchanged; `php -l` clean on 31/31 files. |
| `npm run check:package` | PASS (expected exit 1) | exit 1. The only FAIL rule is `placeholder-urls`, and its only hit is `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`). Source-parity and freshness pass, so the artifact carries the fixed `ConfigTransformer.php`. |
| `npm run check:package -- --allow-placeholder-urls` | PASS | exit 0, `OK (placeholder-urls BYPASSED, not releasable)`. The BYPASSED list is exactly `section-editor-kit.php:31`. |
| docs-site `npm test` | PASS | 3 files, 101 tests (includes the voice and em-dash gates) |
| docs-site `npm run type-check` | PASS | 0 errors, 0 warnings |
| docs-site `npm run check:field-reference` | PASS | 43 fragments up to date |
| docs-site `npm run build` | PASS | 34 pages built |
| Reviewer reversion proof (scratch copy) | PASS | See "Test strength" in Section 1 |
| Reviewer domain probe (real save path) | PASS | See the Phase 4.5 appendix |

**Free site state (reviewer's check):**

- The active template and stylesheet are `starterkit-classic`.
- `wp_get_theme('twentytwentyone')->exists()` is false, and the theme directory is absent.
- `sek_starter_install` is ABSENT.
- `git status --porcelain -- site/web/app/themes/` is empty.

## What's Good

- **Root cause fixed at the boundary, with nothing left over.** There is one unwrap, at the top of `editorToConfig()`, and no old-whitelist fallback. The two copied section and content-type blocks were merged instead of both being patched. The stale `phpcs:ignore` reason ("rebuilt from a key whitelist") was rewritten so that it is true. This is lesson `refactors-replace` applied in full.
- **The generator probed past the brief.** The task context traced only the save-side drop. Two extra probes before any edit found the load-side whitelist in `configToEditor()`. A fix confined to the unwrap would have passed the brief's wrapper test, and the unknown key would still have been lost, because it never reached Inactive Fields.
- **The round-trip test is driven from the real render.** `test_editor_round_trip_writes_back_the_original_yaml` takes its field handles and initial values from `AdminPages::renderEditPage()`'s rendered output, not from a hand-written list. It therefore follows the real editor field list, including the new Image field, and it asserts the exact orphan set.
- **Preservation is driven only by what the editor posts.** The save never re-reads the file, so deleting an Inactive Fields entry before saving still deletes the key. This is a design decision recorded and documented, not an accident.
- **The post-type editor gained more than expected.** The schema-valid `PostTypeConfig.sections` key, and shared scalars such as `label` that the post-type editor has no field for, were in the same trap and are now preserved. The reviewer's probes P1 and P2 confirm this.
- **The generator caught its own near-miss.** Its reflection records a defensive `is_array($data) ? $data : []` coercion that it added and then reverted, because that coercion would itself have written `fields: []`. This is the right instinct on a save path.
- **Honest records.** The evaluator's premium flake (`mass-migration-admin.spec.ts:194`) was recorded with both runs, neither waived nor hidden.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None. The reviewer's domain probe found no cell where the top-level save drops the fields, drops a known key or silently deletes a top-level key the editor received.

### High (H)

None.

### Medium (M)

**M1: Unknown keys inside a field config are still silently deleted on save (routed coordination note `[pds-4.5-1 → pds-4.5-review]`).**

- **Where:** `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php`, in `buildFieldValues()` (line 956) and `transformFieldEntryToConfig()` (line 327). Both are key whitelists, and the same applies at every nesting depth (tabs, repeater, children).
- **Probe F1:** this is the reviewer's probe through the real save path (`handleSubmission()`, then `writeFile()`, then `readFile()`). A starter `sek-hero.yaml` whose first field carries `x_note: field-level` saves with `fields[0]` keys `label, handle, type, description`. `x_note` is gone, with no Inactive Fields entry and no message.
- **What the loss is limited to:** keys that are not schema-valid. A transformer round trip (`configToEditor()` then `editorToConfig()`) over every committed config in the repo returned `equal=45 differ=0`. That covers 45 files: the sage, starterkit and starterkit-classic blocks and post types, plus the plugin's starter, including the kitchen-sink configs that use every field type. Every `SectionConfigField` variant is `additionalProperties: false`, so the lost keys are ones `npm run lint:config` would also flag.
- **Why it still matters:** it is the same silent deletion the maker rejected at the top level, including for "a key a later schema adds". A future field-level schema key that the transformer is not taught about would also vanish on the next Save Config.
- **Why it is not in scope for pds-4.5-1:** the maker's decision was scoped to top-level keys, and the generator correctly stopped there.
- **Fix shape, if the maker wants parity:**
  - The client already keeps field-level orphans. `reconcileSection()` runs with `preserveLostValues = true` and keeps unknown values in each `content` entry's `lostValues`.
  - On load, `configToEditor()` would put a field config's untransformed keys into that entry's values.
  - On save, `editorToConfig()` would write back only the entry's `lostValues`, recursively through nested fields. It must not write back unconsumed field-form values, because the field forms carry editor-only handles such as `showWhenField`, `showWhenValue`, `minLengthValue` and the adornment tabs value. Writing those back would leak them into the YAML.
  - This is a task-sized change with its own reversion proof, not a one-line edit.
- **Recommended review-fix action (the human decides):**
  - (a) Smallest: state the limitation in `config-editor.mdx` (with L1) and re-route the note as `[pds-4.5-review → pds-review-full]`, so the closure review records it as a known limitation or a follow-up.
  - (b) Full fix now: create pds-4.5-2 via the Task Creation Path. pds-5-1 already depends on pds-4.5-review, so Phase 5 would wait.
  - The reviewer leans to (a). The lost keys are schema-invalid and inert at runtime, Phase 5 is release-critical, and (a) makes the behaviour stated rather than silent. A field-level key a later schema adds is the one case that would justify (b).

### Low (L)

**L1: `config-editor.mdx` says an orphaned top-level key is "written back to the file unchanged", but three cases are silently dropped.**

- **Where:** `docs-site/src/content/docs/defining-sections/config-editor.mdx:46-49`.
- **The three cases:**
  - An unknown top-level key whose value is an empty list or empty map (`x: []`, `x: {}`; PHP encodes both as `[]`). `reconcileFields()` Step 3 skips empty arrays when it collects lostValues (`src/lib/sectionsDataLayer.ts:407`), so the key never reaches the payload. The reviewer's probe E4 shows the PHP side would keep it if posted; the loss is client-side.
  - A top-level YAML key literally named `content` or `_filePath`. `configToEditor()` skips these as `EDITOR_RESERVED_KEYS` (`ConfigTransformer.php:50`, `:189`).
  - Field-level keys (M1). The page says "top-level key", so field-level keys are outside its claim, but a reader cannot tell that field-level keys behave differently.
- **Context:** the generator recorded all three as known limitations, and none of them is a schema key. The docs page is the only reader-facing statement, though, and it currently promises more than the code does.
- **Fix:** add one sentence to the paragraph, for example: "Keys with an empty list or map as their value, keys named `content` or `_filePath`, and unknown keys inside a field's own config are not kept." Then run the four docs-site gates. Folding the M1 limitation in here is the M1(a) route.

**L2: A code comment and a test name describe the passthrough with the wrong example.**

- **The comment:** `ConfigTransformer.php:182-183` gives "the schema-valid `image` on a post type" as an example of a key `configToEditor()` has no transform for. `image` is in `SCALAR_KEYS`, so it is transformed for both config types and never takes the passthrough branch. It is also not a `PostTypeConfig` key: the post-type schema's keys are `fields, migrations, preview, previewDebounce, sections`. The correct example is the post type's schema-valid `sections:` key, which is what the generator's own test uses.
- **The test name:** `ConfigTransformerTest::test_configToEditor_passes_a_section_only_key_through_on_a_post_type` (line 1783) passes `sections`, which is a post-type-only key, not a section-only key. Its inline comment ("The post-type editor has no label field: configToEditor() emits the shared scalars") describes a `label` the fixture does not contain.
- **Fix:** comment and naming edits only. Use `sections` as the example in the comment, and rename the test to something like `..._passes_a_post_type_schema_key_through` with a matching inline comment. No behaviour change.

**L3: session-024 says the docs edit is uncommitted.**

- **Where:** `.context/praxis/specs/plugin-directory-submission/progress/session-024.md:39` says `config-editor.mdx` is "(nested repo, uncommitted)".
- **What happened:** the documentation step committed it as docs-site `41e9cb4 [pds-4.5-1]: docs - Document Inactive Fields preservation and the section Image field`. The session is the durable record, and a later sweep reading it would look for an uncommitted change that does not exist.
- **Fix:** replace the parenthesis with "(nested repo, committed as docs-site `41e9cb4`)".

### Observations (no action)

- **Preservation domain: verified.** Every cell of payload shape {wrapped, flat} × editor {section, post-type} × key class {schema-valid but fieldless, unknown, editor-only} passed through the real save path. The per-cell table is in the appendix.
- **Precedence rule: stated, tested and sensible.** A key in `values` (even with an empty value) or already written by the transform wins over a same-named orphan. Probe E2 (values `new`, orphan `old`) wrote `new`. Probe E3 (values `icon: ''`, orphan `icon: layout`) omitted `icon`, which is right: the editor shows the field, so clearing it is the author's latest word. `test_values_take_precedence_over_an_orphan_of_the_same_key` covers this.
- **Write-time validation: there is none, and the stated rule holds.** `ConfigFileManager::writeFile()` checks the path and calls `Yaml::dump()`. `ConfigLoader` reads YAML without schema validation; `rg -i 'schema|additionalProperties'` over both files finds only path validation and the post-type `sections` check. Schema validation lives only in the dev-time `npm run lint:config`. An unknown key is therefore written as a hand edit would write it and flagged the same way. This is never silent deletion.
- **The legacy two-key wrapper is deliberately not recognised.** `main.tsx` also accepts a pre-sentinel `{ values, lostValues }` shape for old post data. `unwrapEditorPayload()` does not, because the config editor has no producer for that shape: the bundle always sets the sentinel, and an unmounted editor posts PHP's flat initial values. `test_only_the_true_sentinel_marks_a_wrapper` pins that a flat config whose own keys are `values` and `lostValues` is written verbatim. The divergence from `main.tsx` is recorded and justified, so it is not a finding.
- **The premium global-section editor is not on this save path.** It saves JSON through its own REST routes, so the fix correctly does not touch it.
- **Pre-existing, outside the diff: a non-object JSON body raises a `TypeError`.** If `sek_config_data` decodes to a scalar or `null` (for example the body `5` or `null`), `handleSubmission()` passes it to `editorToConfig(array …)`, which throws a `TypeError` and returns a 500. Before this phase the behaviour was the same. Only a hand-crafted POST behind the nonce and `manage_options` can reach it; the editor UI always posts an object. A clean fix needs a new translatable error string. The generator rightly rejected coercing to `[]`, which would have written `fields: []`. Recorded so pds-review-full can weigh it; no action in this sub-phase.
- **Inactive Fields copy.** The panel text ("Lost values from fields that aren't in the current config…") reads oddly for a hand-written key that is now kept on purpose. This is the generator's review-addressed UX note and a maker labelling matter.

### Process Observations

#### Common Friction Points

- **Locating the PHP namespace for `wp eval` probes cost retries.** The evaluator reflection reports two failed `wp eval` attempts before it found `\SEK\ConfigTransformer`. The reviewer's first eval-file run also tripped on `wp eval-file` scoping, because top-level variables are not globals and needed `$GLOBALS`. Two of the phase's three agents who probed PHP hit friction at the same step.
- **zsh hazards keep surfacing.** The generator reflection reports that `tail -2 a b` fails in zsh ("option used in invalid context"); `tail -n 2` works.

#### Effective Patterns

- **Probe both transform directions and both payload shapes before editing.** This is what found the load-side whitelist (generator reflection, "What worked").
- **Backup-copy reversion with `sha256sum -c` and `cmp` restore.** The generator and evaluator both used it, and neither needed `git checkout`. The reviewer used the safer variant, a copy of the whole plugin under `/tmp` with only the vendor symlink re-pointed, which never touches the working tree.
- **Verify capture evidence instead of re-running it** (lesson `capture-evidence-verified-not-re-run-for-asset-gates`). The evaluator and reviewer both checked parse equality, the state-dump diff and the screenshot without repeating the live bracket.

#### Prompt Improvement Recommendations

- Task contexts for a "save drops data" defect should require a probe of both transform directions (load and save) and both payload shapes before any fix. Evidence: the pds-4.5-1 generator reflection's first suggestion; the brief probed only the save side. This becomes Section 3 Recommendation 1.
- Evaluator prompts that ask for a `wp eval` probe should name the PHP namespace of the class under test and point to the `wp-eval-bootstrap-globals` entry in `commands.json`. Evidence: the pds-4.5-1 evaluator reflection. This becomes Section 3 Recommendation 2.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

pds-4.5-1 was prescribed `[refactors-replace, fixture-isolation-for-round-trip-tests, playwright-concurrent-dispatch-shared-docker-race, test-failures-never-out-of-scope]`. Its progress session lists the same four in `lessons_applied` and narrates each one.

- **`refactors-replace`: confirmed by the diff, and effective.** There is one unwrap boundary and no fallback branch. The duplicated content-type block, with its separate field and migration handling and early `return`, was deleted, and the two paths merged. The `phpcs:ignore` reason and the handler comment were rewritten, not left stale. The inline Vitest field mirror was replaced by one shared constant. `rg -n "editorData\['" includes/ConfigTransformer.php` finds no remaining direct read of the raw payload after the unwrap.
- **`fixture-isolation-for-round-trip-tests`: confirmed.** The PHPUnit round trip reads committed starter YAML read-only and captures the write through a mocked `writeFile()`. The live Save Config ran only on the throwaway `twentytwentyone` install's copy of `sek-hero.yaml`. `git status -- site/web/app/themes/` is empty now; the reviewer checked. The reviewer's own probe wrote only to `/tmp/pds45r/theme` inside the container, and that directory was removed afterwards.
- **`playwright-concurrent-dispatch-shared-docker-race`: confirmed by records.** The generator, the evaluator and the reviewer all ran the two projects one after the other. The single premium failure in the evaluator's first run (`mass-migration-admin.spec.ts:194`) came right after the free project recreated the containers, and it passed on rerun. Because dispatch was sequential, this is not the concurrent-dispatch signature. It is recorded as an observed flake.
- **`test-failures-never-out-of-scope`: confirmed.** Every gate ran. The flake was reported with both runs, not waived. The generator also ran the docs-site suite because it edited a docs page.

Non-prescribed lessons: no violation was observed.

- `capture-evidence-verified-not-re-run-for-asset-gates` was applied by the evaluator, and its "an Inactive Fields badge visible in a capture is a product finding" clause was honoured. The screenshot's Inactive Fields entries are the intended outcome here, not a defect.
- `string-rename-breaks-value-asserting-e2e-specs` was applied unprompted: the generator ran an e2e label sweep for "Image" before adding the field.

### Suggested Actions

- **New lesson (weight 2, category architecture): `lossless-transform-boundaries-pass-unknown-keys-through`.**
  - Summary: a config or editor transform pair that reads and writes fixed key whitelists is a silent-deletion sink in both directions. Any key outside the list is dropped on load, so it never reaches the UI, or dropped on save, so it never reaches disk.
  - What to do instead: when a data-loss defect is traced to a save path, probe the load transform and the save transform, with every payload shape the client posts, before fixing. Make unknown keys pass through by default, under a stated precedence rule, rather than extending the whitelist.
  - Origin: plugin-directory-submission pds-4-review (M2(d), the `description:` orphan, and the review-fix observation) and pds-4.5-1. The brief traced only the save-side wrapper drop; the generator's two load-side probes found the `configToEditor()` whitelist. The field-level sibling is pds-4.5-review M1.
  - Distinct from `refactors-replace`, which is about removing the old path, and from `fixture-isolation-for-round-trip-tests`, which is about where a round trip writes. This lesson is about what a round trip must preserve.
- **Weight adjustment:** none. `refactors-replace` is already at 4, and one more clean application does not need a bump. `playwright-concurrent-dispatch-shared-docker-race` stays at 3. This phase is consistent with it but adds no new evidence.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**pds-4.5-1** (task-creation-result by the pds-4-review review-fix, Task Creation Path):

- **Prompt effectiveness: high.**
  - The prompt fixed the outcome ("preserve verbatim, never drop fields") and left five named design choices for the generator to record: unwrap location, precedence, flat-path preservation, write-time validation, and the `image` field. The generator recorded all five.
  - It gave the traced chain and probe "as facts to reproduce first, not to trust". The generator reproduced them, and that reproduction step is how it found the load-side layer.
- **Prompt issues: one gap.**
  - The brief's probe and task context traced only the save direction. The load-side whitelist in `configToEditor()` was found by the generator's own initiative. A less thorough generator could have shipped an unwrap-only fix that passed the brief's own test.
  - The task context's "Even in the flat shape, `editorToConfig()`'s whitelist drops any top-level key it does not know" pointed at the save side only.
- **Template catalogue usage: matched.**
  - `generator/general.md` fit a PHP save-path fix with PHPUnit and Vitest coverage. `evaluator/prompt.md` (unified) and `documentation/standard.md` were run without customisation friction.
  - Raising the documentation model to sonnet for the register flip worked. The flip landed at the only copy, `session-023.md:107`.
- **Validations accuracy: correct and complete.**
  - `[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]` covered every surface touched.
  - The packaging gates were correctly left to this review, because plugin source changed after Phase 4's packaging gates.
  - The evaluator ran its own probe and its own reversion.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-4.5-1 | templates/base/standard-pipeline.yaml | 7 customisations: review-fix origin; generator scope; live check folded into the generator; evaluator gate set; documentation model raised; models; Mode B context | None structural. Handoffs follow their templates. The generator's "Known limitations" block is an addition the template does not prescribe, and it was useful. |

### Pattern Observations

- **Customisation candidates:** none at the 2+ threshold within this one-task sub-phase. The "fold the live check into the generator under a named state bracket" customisation recurs from pds-4-3, pds-4-3a and pds-4-review. It is already handled by citing the predecessor capture log, so no template change is proposed.
- **Context removal candidates:** none.
- **Optional step candidates:** none. Every step ran.
- **Handoff format candidates:** none blocking. The documentation reflection notes that it did not re-carry the 15 older open notes into session-024 because session-023 is the full ledger. That made the reviewer's sweep longer: older sessions 005, 007, 009, 015 and 018 still carry superseded `(open)` duplicates of notes that session-023 re-carries. The sweep handled this, so it is not a format defect, but see Recommendation 3.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/review/review-fix.md` § `## Task Creation Path` → `### Compose Task Folders`
- **Change**: Add one rule for tasks composed from a data-loss defect. The task context must list, as probes to reproduce before any edit, the load transform and the save transform, each with every payload shape the client can post: flat and wrapped, and at top level and nested where the shape nests. It must not trace only the direction in which the loss was observed.
- **Evidence**: The pds-4.5-1 task context traced only `editorToConfig()` on the wrapped shape. The generator's extra probes found that `configToEditor()` also dropped unknown keys (generator-result-1 § Reproduction; process-reflection-generator § Suggestions). The field-level sibling (M1) is a third layer that a nested-shape probe would have surfaced at task creation.
- **Rationale**: The defect class is "a transform pair silently drops keys". Tracing one direction lets a correct-looking partial fix pass its own test.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § `## Error Capture`. If a probe-specific heading exists, use that instead; the target is the section that tells the evaluator how to run its own checks.
- **Change**: When an evaluator is asked for its own `wp eval` or `wp eval-file` probe, the task's evaluator prompt must name the fully qualified PHP class (for example `\SEK\ConfigTransformer`). Add one line pointing to `commands.json` → `wp-eval-bootstrap-globals`, and note that `wp eval-file` top-level variables are function-scoped: use `$GLOBALS` or pass dependencies as parameters.
- **Evidence**: The pds-4.5-1 evaluator reflection reports two failed `wp eval` tries before it found the namespace. This review's first eval-file probe hit the scoping issue.
- **Rationale**: Removes a predictable retry from every PHP probe step.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/review/phase-review.md` § `## Context` → `### Context Loading Procedure`, item 9 (open coordination-note sweep)
- **Change**: Add a sentence: "When a later session re-carries a note with `original token at session-NNN.md:L`, the earlier copy is a superseded duplicate. Disposition the note once, against its newest re-carry, and do not raise each older `(open)` copy separately."
- **Evidence**: This review's sweep returned the same notes at session-005, -007, -009, -015 and -018 and again at session-023, the current full ledger. Only session-023 and session-024 are live. Telling the duplicates from the live copies took manual cross-referencing.
- **Rationale**: Keeps the mandatory sweep exhaustive without inflating it with superseded copies.

---

## Phase 4.5-Specific Analyses

### Appendix A — Preservation-Domain Probe (real save path)

**Method.** The probe was `wp eval-file` in the free php-cli container, using `pds45r/probe.php` from the session scratchpad. Each cell went through these steps:

1. Seed a throwaway theme (`/tmp/pds45r/theme`, with its own `.sek.yml`) through `ConfigFileManager::writeFile()`.
2. Load it with `readFile()`, then `configToEditor()`, then inject `_filePath` as `AdminPages::renderEditorPage()` does.
3. Split the result as `reconcileValues()` would: the editor's field handles go into `values`, every other key into `lostValues`.
4. Post through the real `ConfigFormHandler::handleSubmission()`, with a valid nonce, the admin user and `terminate()` overridden.
5. Read the file back with `readFile()` and compare the two arrays key-sorted. After the probe, the theme directory was removed from the container.

**Seeds:**

- **Section:** starter `sek-hero.yaml` plus `image`, `x_custom_note: keep me`, nested `x_custom_map {owner, tags[a,b]}`, `x_int: 5`, `x_bool: false`, `x_null: null` and two migrations.
- **Post type:** starter `page.yaml` plus `sections: [sek-hero]` (schema-valid, fieldless), `label`, `image`, `x_custom_note` and nested `x_custom_map`.

| Cell | Shape × editor | Key classes exercised | Orphans posted | Result |
|------|----------------|----------------------|----------------|--------|
| S1 | wrapped × section | `image` (has a field), unknown scalars, map, int, bool, null; `_filePath`, `_id` | 5 unknown | PARSE-EQUAL; no `_id`, `_filePath`, `$sekWrapper` or `lostValues` key anywhere in the written YAML |
| S2 | wrapped × section, Image field removed (pre-fix bundle) | `image` as a fieldless schema-valid orphan | `image` + 5 unknown | PARSE-EQUAL; no editor-only leak |
| S3 | flat × section (editor never mounted) | all keys in `values` | n/a | PARSE-EQUAL; no editor-only leak |
| S4 | flat × section (mounted, no orphans) | known keys only | none | PARSE-EQUAL; no editor-only leak |
| P1 | wrapped × post-type | `sections`, `label`, `image` (fieldless), unknown | 5 | PARSE-EQUAL; no editor-only leak |
| P2 | flat × post-type (unmounted) | as P1, all in `values` | n/a | PARSE-EQUAL; no editor-only leak |
| E1 | wrapped × section, a hostile `_filePath: evil.yaml` added as an orphan | editor-only key as an orphan | 6 | PARSE-EQUAL; `_filePath` not written |
| E2 | precedence: values `x_dup: new`, orphan `x_dup: old` | same-name collision | 6 | `x_dup: new` written (values wins) |
| E3 | precedence: values `icon: ''`, orphan `icon: layout` | cleared known field vs stale orphan | 6 | `icon` omitted (values wins; the cleared field is honoured) |
| E4 | wrapped × section with `x_empty: []` posted as an orphan | empty list (PHP side only) | 6 | `x_empty: []` written; the loss in L1 is client-side only |
| F1 | wrapped × section, field-level `x_note` | field-level unknown key | 5 | `x_note` dropped from `fields[0]` (M1) |

**Corpus round trip (supports M1's scope statement).** Every committed section and post-type YAML in the repo went through `configToEditor()` then `editorToConfig()`: 45 files from `themes/{sage,starterkit}/resources/views/blocks`, `themes/starterkit-classic/blocks`, `themes/*/config/post-types` and the plugin's `starter/`. The result was `equal=45 differ=0`. No schema-valid key in real use is lost at any depth.

### Appendix B — Test Strength and Reversion Re-proof

- **Reversion proof.** The reviewer copied the whole free plugin to `/tmp/pds45r-sek` in the premium php-cli container and re-pointed the `vendor/section-editor-kit/sek-core` path-repo symlink. Only the copy's `includes/ConfigTransformer.php` was replaced with `git show 302abf75~1:` content; its sha256 is `61382b65…`, which matches the generator's recorded pre-fix hash. The command was `vendor/bin/phpunit --filter "wrapped|flat_payload|values_take_precedence|only_the_true_sentinel|passes_untransformed|passes_a_section_only_key|editor_round_trip|exposes_an_image_field"`. The result was exit 2: `Tests: 12, Assertions: 25, Errors: 4, Failures: 7`, so 11 of 12 fail. The twelfth, the AdminPages Image-field test, passes because `AdminPages.php` was not reverted, as expected. With the fixed transformer restored to the copy: `OK (12 tests, 78 assertions)`. The copy was then deleted. The working tree was never touched.
- **Real-YAML round trip.** `test_editor_round_trip_writes_back_the_original_yaml` covers the starter section `sek-hero` with `image:` and the unknown keys `x_custom_note` and nested `x_custom_map` added. It also covers the starter post type `page` with `sections:` and the same unknowns. Both run through the rendered editor page and `handleSubmission()`. This meets the focus area.
- **Vitest cases.** The 3 cases lock the client half of the contract, which was already correct, so they do not fail without the PHP fix, as the generator stated. They would catch a regression in the shared field mirror, in reconcile or in HiddenInput's wrapper emit.

### Appendix C — Live Evidence Verification (not re-run)

- **Seeded vs saved YAML:** `yaml.safe_load` of `live-sek-hero-seeded.yaml` equals `live-sek-hero-saved.yaml`: `True`, 10 top-level keys each. `image: images/hero-preview.png`, `x_custom_note: keep me` and `x_custom_map {owner: tom, tags: [a, b]}` are intact.
- **State dumps:** `diff live-state-before.txt live-state-after.txt` exits 0, so the dumps are STATE-IDENTICAL.
- **Screenshot (viewed):** `live-config-editor-after-save.png` shows Edit Section with Image populated (`images/hero-preview.png`) between Icon and Description. Inactive Fields shows a count of 2, listing `x_custom_note` ("keep me") and `x_custom_map` (`{"owner":"tom","tags":["a","b"]}`), each with copy and remove controls. The remove control is the one the docs' "Removing the entry … deletes it" relies on. No error is shown.
- **Free site now:** `starterkit-classic` is active, `twentytwentyone` is absent, `sek_starter_install` is ABSENT, and the themes git status is empty. These are the reviewer's own checks, recorded under Validation Results.

### Appendix D — Coordination-Note Disposition and AVL

The sweep was `rg -n 'COORDINATION-NOTE \(open\)' progress spec.md`. session-023 is the current full ledger, with 15 open notes after the pds-4.5-1 flip. Older copies in sessions 004/005/007/009/012/015/016/017/018/020 are superseded duplicates that carry `original token at` back-references.

| Note | Disposition |
|------|-------------|
| `[pds-4-review → pds-4.5-1]` config-editor save data loss | Closed: `(closed: pds-4.5-1)` at `session-023.md:107`. `rg -n -F '[pds-4-review → pds-4.5-1]'` over the whole `.context/praxis` tree finds no `(open)` copy in `progress/` or `spec.md`; the other hits are task prompts and frozen handoffs. Verified, as the register focus area asked. |
| `[pds-4.5-1 → pds-4.5-review]` field-level unknown keys (`session-024.md:53`) | (b) Routed as finding M1. The review-fix that lands M1's chosen route flips it: with (a), to `(closed: phase-4.5-review)` plus a re-routed `[pds-4.5-review → pds-review-full]` note; with (b), on the new task. |
| `[pds-4-review → pds-review-full]` relative `svgPath` | (c) Re-carried: its owner is the closure review. |
| `[pds-4-review → pds-5-2]` WordPress currency re-check | (c) Re-carried to Phase 5. |
| `[pds-3-1 → pds-5-2]` vendor file-type checks | (c) Re-carried to Phase 5. |
| `[pds-1-4 → pds-5-2 / A6]` Plugin Check honours `phpcs:ignore` | (c) Re-carried to Phase 5. |
| `[pds-3-review → pds-5-2]` check-package token | (c) Re-carried to Phase 5. This review's own `check:package` result is under Validation Results. |
| `[pds-3-2 → pds-6-1]` placeholder-urls exit 0 after the domain swap | (c) Re-carried to Phase 6. Still true; see this review's `check:package` run. |
| `[pds-4-2 → pds-6-1]` readme docs and marketing links | (c) Re-carried to Phase 6. |
| `[pds-3-review → pds-6-1]` `release:free` script | (c) Re-carried to Phase 6. |
| `[pds-4-2 → pds-6-2]` readme Contributors | (c) Re-carried to Phase 6. |
| `[pds-2-2 → pds-6-2]` prefix inventory `sek_render_sections()` | (c) Re-carried to Phase 6. |
| `[pds-1-review → pds-6-2]` `sek_` prefix rationale | (c) Re-carried to Phase 6. |
| `[pds-3-review → pds-6-2]` re-derive pro-minus-free identifiers | (c) Re-carried to Phase 6. |
| `[pds-2-5 → pds-6-3]` A3 guarded page.php edit | (c) Re-carried to Phase 6 (A3 stays Pending). |
| `[pds-2-2 → pds-6-4]` starter-kit ZIP integrity | (c) Re-carried to Phase 6. |
| `[ms-6-2, re-carried → plugin-directory-submission]` starter-kit README wp.org URL swap (`spec.md:171`, `session-023.md:102`; live copy marketing-site `session-028.md:87`) | (c) Re-carried to Phase 6. |

**AVL terminal-state checkpoint.** No Assumption Validation Log row (A1–A7, `spec.md:56-64`) names Phase 4.5 as its `Validated When` target. `git show 302abf75 --stat -- spec.md` is empty, so no row was flipped in this sub-phase. That is correct, because no assumption validates here.

---

## Recommendation: APPROVE (review-fix: 4 items, ~small: 1 docs paragraph + note re-route for M1(a)/L1, 1 comment and 1 test rename (L2), 1 session-line edit (L3); M1(b) instead would add one fractional task)

The top-level fix is correct, at the boundary and complete across the enumerated domain. Every probe cell preserved the config, and no editor-only key reached the YAML. The precedence and write-time rules are stated, tested and sensible. The new PHP tests are load-bearing: the reviewer's scratch-copy reversion made 11 of 12 fail. The live evidence holds, the free site is in its baseline state, and the regression set is green, with the gate details above.

Nothing found would let the save drop a config's fields or silently delete a top-level key the editor received, so nothing here is REQUEST_CHANGES-or-BLOCK material under the human-decision prompt's bar. M1 is the one substantive open question. It is a scope decision for the maker (state the limitation now, or fix it now and delay Phase 5), not a defect in pds-4.5-1's deliverable. L1 to L3 are small truth fixes.

### Sign-off points for the human-decision gate

- **AVL:** no assumption validates in sub-phase 4.5. No AVL row lists Phase 4.5, and `spec.md` is unchanged in `302abf75`, so no row was flipped. Accept.
- **The `image` field:** pds-4.5-1 added a section-editor `Image` text field (`AdminPages.php`, after Icon, description "Thumbnail image URL shown for the section in the section picker."). That was the right call:
  - `image` is schema-valid (`SectionConfig.image`), and the section picker uses it as its thumbnail, so listing it under Inactive Fields would mislabel a valid key as lost. This is the same reasoning the maker accepted for pds-4-review M2(d)'s Description field.
  - Preservation without the field is still in place and tested (probe S2; the transformer tests post `image` as an orphan), so a bundle without the field also keeps the key.
  - The e2e label sweep found no config-editor locator that collides with "Image", and both Playwright projects pass.
  - One caveat for the maker: it is a plain text field for a URL or path, not a media picker. That matches how `icon` is edited.
