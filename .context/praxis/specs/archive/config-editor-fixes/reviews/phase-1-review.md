# Code Review: config-editor-fixes - Phase 1: Fix save crash on showcase.yaml

## Summary

Phase 1 fixes the `Array to string conversion` crash that occurred when saving showcase.yaml from the admin config editor. The root cause was an asymmetry between how `post_type` was modelled on disk (YAML array of strings) and in the editor (single-string text field). Phase 1 eliminates the asymmetry by modelling `post_type` as a repeater of strings in both places, mirroring the already-proven `link.types` and `address.countries` sibling patterns end-to-end.

Two implementation tasks executed cleanly:

- **cef-1-1** replaced the `type: text` Post Type field in `post-object.yaml` with a `type: repeater` / inner `value: text` pattern and removed the invalidated three-line design comment.
- **cef-1-2** updated `ConfigTransformer.php`'s `case 'post-object':` in both `buildTypeOptionsForConfig` (save) and `unflattenTypeOptionsToEditor` (load) to round-trip between `['posts', 'pages']` on disk and `[{_id, value}]` in editor state, matching `address.countries` exactly. The matching PHPUnit assertion in `test_post_object_field_round_trip` was updated in place to `['posts', 'pages']`.

Both tasks passed on their first evaluator iteration. A full browser round-trip on the WordPress-reachable showcase fixture (save -> success notice -> reload -> repeater remount with `posts` and `pages` intact) confirmed the fix works under real data flow, not just under PHPUnit's synthetic inputs. PHP unit tests (316 passing), TypeScript type-check, ESLint, Vitest (1540 tests), and the Vite production build all pass.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` | +6/-3 | PASS — clean replacement, outdated comment removed, matches `link.types` shape exactly |
| `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` | +14/-2 | PASS — both arms mirror `address.countries` exactly, no dual-path, no coercion |
| `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` | +1/-1 | PASS — single in-place update to `['posts', 'pages']` |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | PASS | `npm run lint` clean |
| Tests (Vitest) | PASS | 1540/1540 passing across 92 files |
| Build | PASS | `npm run build` built in 2.10s, no warnings |
| PHP tests | PASS | 316/316 tests, 1095 assertions (`make test`) |

Front-end checks are clean trivially because Phase 1 does not modify TypeScript. PHP tests include the updated `test_post_object_field_round_trip` which now asserts the canonical two-element array shape.

## What's Good

**Sibling-mirroring discipline.** The save arm (ConfigTransformer.php:527-536) and load arm (ConfigTransformer.php:959-968) are byte-for-byte structural mirrors of the `address.countries` sibling (lines 497-504 for save, 917-926 for load). Same function names (`array_map`, `array_filter`, `array_values`), same key names (`_id`, `value`), same condition check (`is_array && !empty`). This is the exact application of `reconciliation-awareness` the lesson prescribes — use an already-verified sibling rather than invent a variant.

**Clean refactor — no residue.** `refactors-replace` was applied literally: the old `setStringOpt`/`setEditorOpt` scalar calls are entirely gone (no commented-out preservation, no `is_array` dual-path, no backwards-compat fallback). The invalidated design comment in `post-object.yaml` was deleted outright rather than softened. Only the field handle name `post_type` survives from the old design, which is intended — it maps to the `PostObjectFieldOptions.post_type` TypeScript interface.

**In-place test assertion update.** `test_post_object_field_round_trip` was updated in place (single `post_type => ['posts', 'pages']` replacement) rather than duplicated, preserved as a legacy both-shapes matcher, or commented with a fallback. The contract is single-shape and the test reflects that.

**Real browser round-trip.** The evaluator exercised `admin.php?page=wce-config-edit&type=section&path=showcase.yaml` (the WordPress admin route, not the dev harness) and captured three checkpoints: editor mount showing the repeater with both entries, successful save with banner, and post-reload verification that the repeater remounted with `posts` and `pages` intact. The byte-level diff on `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` confirmed no semantic change to the `post_type` block. This is the reality-test the `reconciliation-awareness` lesson exists to force, and it passed.

**Scope containment.** The `case 'taxonomy':` arm was deliberately left untouched (consistent with A1's invalidation during planning), and no `children.sections` edits leaked into the diff. The generator's cross-cutting `post_type` scan correctly reported adjacent usages as unrelated (WordPress native `WP_Post::$post_type`, settings-page dir path, schema already `anyOf [string, array<string>]`) without auto-fixing them — exactly the report-only discipline the prompt prescribed.

**Assumption log integrity.** A1 (taxonomy crash symmetry) and A6 (post_type scalar modelling) in `spec.md`'s Assumption Validation Log still correctly read as Invalidated 2026-04-15. No drift during execution.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Every concern called out in the Phase 1 review prompt (invented variant, defensive `is_array` dual-shape branch, coercion hiding the original cast, backwards-compat fallback, diff targeting dev-harness mirror) is absent from the diff.

### Medium (M)

None.

### Low (L)

**L1: Empty-array case silently drops the `post_type` key on save.**
- **Location**: `ConfigTransformer.php:529-534` (save arm).
- **Observation**: The save path guards with `if (is_array($postTypes) && !empty($postTypes))`. If the editor submits an empty array (user deleted all repeater entries), the `$opts['post_type']` key is not set, so the saved YAML will omit `post_type` entirely rather than emitting `post_type: []`. The `address.countries` sibling has the same behaviour (lines 497-504), so the fix mirrors the sibling faithfully and this is likely intentional convention — empty optional arrays are elided rather than serialised as `[]`. Worth noting only because if any downstream consumer distinguishes "unset" from "empty array", the round-trip could lose that signal. No action recommended unless Phase 3's audit surfaces a consumer that cares.
- **Severity**: Low — the behaviour matches the established pattern and there is no evidence of a consumer that distinguishes the two states.

**L2: `documentation-result-1.md` for cef-1-2 contains a minor inaccuracy about the crud-operations diagram metadata.**
- **Location**: `.claude/specs/config-editor-fixes/tasks/cef-1-2/handoffs/documentation-result-1.md:50-52`.
- **Observation**: The documentation handoff says the diagram "is already marked outdated in metadata from prior code changes; this PHP change is orthogonal". That framing is correct — the diagram is indeed marked `status: outdated` from earlier specs (ce-1-1 and ce-1-3 changelog entries) and does not depict per-field-type shape transformations. The `diagrams-during-planning` lesson is therefore not violated. However, the documentation handoff could have been more explicit that the correct action was "no-op (already outdated, orthogonal scope)" rather than framing it as an evaluation where both options (update or flag outdated) were considered. Cosmetic.
- **Severity**: Low — handoff narrative clarity, not correctness.

### Process Observations

#### Common Friction Points

- **Docker containers not running at evaluator start** (cef-1-2 evaluator reflection). The evaluator had to run `make up` and `make isAccessible` before `make test` succeeded. This is a systemic pattern — any task with `php-test` or `browser` validations risks the same preflight cost. The cef-1-2 evaluator reflection explicitly flags this.
- **Agent-browser ref invalidation after scrolling and field expansion** (cef-1-2 evaluator reflection). After scrolling to and expanding the Post Object field, previously-captured refs to inner textboxes were stale. Had to re-snapshot to get usable refs. This is consistent with the MEMORY.md note about `agent-browser: always snapshot -i first, then use @ref` — but the prompt did not emphasise that re-snapshotting is mandatory after any scroll-then-expand sequence, only after scrolling alone.
- **rg flag confusion** (cef-1-2 generator reflection). One `rg --include='*.php'` call failed because `--include` is a grep flag, not rg. Corrected to omit the flag (rg recurses by default). CLAUDE.md flags the rg-vs-grep alias but doesn't show specific flag differences. Low-frequency friction.

#### Effective Patterns

- **Static predecessor-state.md context file** (cef-1-2 generator reflection explicitly calls this out). Materialising the predecessor summary as a file rather than inlining it in the prompt gave both the generator and evaluator a shared reference, and made offset selection for Read calls straightforward. The generator reflection suggests no change is needed — it worked as intended.
- **Explicit sibling-pattern pointers** (both cef-1-1 and cef-1-2 generator reflections describe zero-friction Reads of `link.yaml`, `address.yaml`, and the corresponding ConfigTransformer.php line regions). Pointing at live files as source-of-truth rather than inlining pattern code avoided drift and did not cost extra Read cycles.
- **Test-assertion update in the same commit as the implementation** (cef-1-2 prompt specifically required this; generator followed through). Kept the evaluator's expected-failure classification logic from ever firing, simplifying the evaluator's verdict computation.

#### Prompt Improvement Recommendations

- **Evaluator prompts with `php-test` or `browser` validations should start with a mandatory `make up && make isAccessible` step, not a conditional check** — evidence: cef-1-2 evaluator reflection explicitly recommends this, and any future PHP/browser task will hit the same friction. Target template: `templates/evaluator/php-evaluator.md`. Priority: medium.
- **Browser-testing subsection of evaluator prompts should make re-snapshot mandatory after any scroll+expand sequence, not just after scroll** — evidence: cef-1-2 evaluator reflection describes two ref-invalidation incidents from scroll-then-expand. Target template: `templates/evaluator/php-evaluator.md` (and the shared browser-testing discipline referenced from `templates/evaluator/prompt.md`). Priority: low.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**cef-1-1 — prescribed: `refactors-replace`.**

- **Prescribed**: Remove the old scalar modelling cleanly; no commented-out residue, no rewritten-but-equivalent comment, no dual-path fallback.
- **Self-reported** (session-001): "The old `type: text` declaration was fully removed — not commented out, not kept as a fallback, not retained as a 'legacy shape' alternative. The only surviving artefact of the old modelling is the `post_type` handle itself, exactly as prescribed. The invalidated design comment... was deleted entirely rather than rewritten to a softer form."
- **Code evidence** (git diff of `post-object.yaml`): The three-line design comment (`# Modelled as text — the editor uses one file per post type so string[] is not needed here.`) is deleted. The `type: text` line is replaced with `type: repeater` plus the new `fields:` block. Only the handle-matches-interface-name comment survives, which is about naming convention, not design. Self-report matches diff exactly.
- **Verdict**: Genuinely applied. Lesson was effective — the prompt's explicit negative-space requirements (enumerating what would count as violations) appear to have locked the generator into a clean-cut approach.

**cef-1-2 — prescribed: `reconciliation-awareness`.**

- **Prescribed**: Mirror an already-verified sibling pattern exactly rather than invent a variant; browser-test the real PHP -> JSON -> React -> PHP flow to catch silent `reconcileValues` drops.
- **Self-reported** (session-002): "No custom logic was introduced; the same function names (`array_map`, `array_filter`, `array_values`), the same key names (`_id`, `value`), the same condition check (`is_array && !empty`) appear in both the new post-object and the existing location/countries arms. The browser round-trip confirmed that this shape is correctly recognized by `reconcileValues` and the repeater mounts with data intact post-reload."
- **Code evidence** (git diff of `ConfigTransformer.php`): Save arm at 527-536 uses `array_values(array_filter(array_map(fn => $t['value'] ?? null, $postTypes)))` — structurally identical to `location.countries` at 497-504. Load arm at 959-968 uses `array_map(fn => ['_id' => $this->generateId(), 'value' => $t], $postTypes)` — structurally identical to `address.countries` at 917-926 and `link.types` at 903-915. No custom logic, no variant. Self-report matches diff exactly.
- **Browser evidence**: Three checkpoints in `cef-1-2/handoffs/screenshots/` confirm the full save-reload cycle on the WordPress admin route. The byte-level diff against `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` (not the dev harness) shows `post_type: [posts, pages]` is preserved exactly.
- **Verdict**: Genuinely applied. Lesson was effective — the sibling-mirroring discipline prevented the exact subtle-deviation failure mode the lesson warns about.

### Suggested Actions

- **Increase `reconciliation-awareness` weight from 3 to 4.** This lesson has now demonstrably prevented a production-critical bug (the showcase save crash) on top of the three Phase-6.5 tasks where it was codified. The pattern "use the verified sibling, not a clever variant" is the load-bearing advice and it keeps paying off. A weight of 4 (core) would more accurately reflect that this lesson belongs in every transformer-edit task's prescription.
- **No changes to `refactors-replace`.** Weight 3 (established) is correct; it was applied cleanly here, and the prompt-authoring pattern of enumerating negative-space requirements inline (not just citing the lesson by name) is what made the application effective. Capture that authoring pattern as a process observation, not as a new lesson — it is already implicit in `refactors-replace`'s "Before implementing, ask explicitly: are we keeping both paths, or is this a replacement?" framing.
- **Candidate new lesson: "Browser reality-test for React-PHP round-trip tasks."** Arguably implied by `reconciliation-awareness`, but could stand alone: any task that touches a PHP transformer arm for a field type consumed by React should include a browser save-reload verification, not just PHPUnit. cef-1-2's evaluator prompt already encodes this as a hard requirement, but extracting it as a lesson would make it prescriptable on future tasks without re-authoring the discipline into each evaluator. Low priority — the discipline is currently carried by the evaluator template and the spec-level reality-test note, and a new lesson risks duplication with `reconciliation-awareness`. Not actioning this now; revisit if a similar task misses the browser-test requirement.
- **No deprecation or merge suggestions.** Both prescribed lessons remain clearly scoped and distinct.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cef-1-1 — `generator/add-field-type-yaml.md` adapted + `evaluator/prompt.md` scoped + `documentation/standard.md`.**

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended. The handoff picked `link.yaml` over `address.yaml` as the pattern to mirror (justifying the choice in the generator-result), and the outdated comment was fully removed. One-iteration pass.
- **Prompt issues**: None. The generator reflection reports zero tool friction and five clean runs. The negative-space enumeration in the prompt (what would count as a `refactors-replace` violation) was load-bearing — a less-disciplined prompt might have let the generator rewrite the comment rather than delete it.
- **Template catalogue usage**: `add-field-type-yaml.md` was adapted rather than used verbatim, with new-file scaffolding stripped and existing-file edit discipline kept. This is a clean adaptation pattern, not a misuse.
- **Validations accuracy**: `[lint-config-field-types]` was the correct scoped validation. Nothing else applied; running `type-check` / `lint` / `test` / `build` would have burned cycles without catching anything.

**cef-1-2 — `generator/general.md` adapted + `evaluator/php-evaluator.md` adapted + `documentation/standard.md`.**

- **Prompt effectiveness**: The generator produced the exact sibling-mirroring code the prompt prescribed. Chose `address.countries` over `link.types` as the primary reference (both are equivalent, chose the more minimal one). Updated the PHPUnit assertion in the same commit as the implementation. One-iteration pass.
- **Prompt issues**: Minor — one `rg --include=*.php` flag error (grep flag, not rg), recovered without retry. No prompt change needed; CLAUDE.md already flags the rg alias. Worth noting only in aggregate if the pattern recurs.
- **Template catalogue usage**: The combination of `generator/general.md` + `evaluator/php-evaluator.md` + a static `predecessor-state.md` context file was well-matched to a PHP transformer edit with a browser reality-test. The explicit sibling-pattern pointers (lines 897-908 for `link.types`, lines 911-920 for `address.countries`) gave the generator a high-confidence starting point.
- **Validations accuracy**: `[php-test, browser]` was the correct pair. `php-test` catches unit-level round-trip errors cheaply; `browser` catches the reconciliation-layer drops PHPUnit cannot. Omitting `type-check` / `lint` / `test` / `build` was correct per the composition diagram's validation-scoping rule (no src/ changes).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-1-1 | `templates/base/standard-pipeline.yaml` | 3 customisations | Adapted `add-field-type-yaml.md` for existing-file edit (stripped new-file scaffolding), scoped evaluator to single check, documentation includes honest-lessons verification |
| cef-1-2 | `templates/base/standard-pipeline.yaml` | 7 customisations | Added `predecessor-state.md` static context file, adapted `php-evaluator.md` with byte-level-diff gate lifted from `evaluator/prompt.md`, evaluator corrected to target theme-level showcase fixture (not dev-harness mirror) |

### Pattern Observations

- **Customisation candidates**: Neither `add-field-type-yaml.md` nor `php-evaluator.md` needed customisation patterns that other tasks would also need in the same way. cef-1-1's "existing-file edit" adaptation is task-specific (most field-type YAMLs will be created, not edited). cef-1-2's "evaluator targets theme-level fixture, not dev-harness" adaptation is a fixture-path fix — worth noting but not a structural template change.
- **Context removal candidates**: None. Every context file in both task folders was used by the generator (verified via generator-result cross-references).
- **Optional step candidates**: None. Both tasks ran all standard pipeline steps (generator, evaluator, documentation).
- **Handoff format candidates**: None. Every handoff was parsed correctly by the downstream step.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/evaluator/php-evaluator.md`
- **Change**: Add a mandatory preflight step at the top of the PHP/browser evaluation: "Run `make up && make isAccessible` before any `make test` or browser navigation. Do not assume containers are running." Current text is closer to a conditional check.
- **Evidence**: cef-1-2 evaluator reflection explicitly flags that `make test` exited 2 with "service php-cli is not running" on first attempt, requiring a `make up` retry. Any Phase 3/4 task with `php-test` or `browser` validations will hit the same friction.
- **Rationale**: Preflight discipline avoids a predictable first-iteration delay. The evaluator reflection explicitly recommends this change.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/php-evaluator.md` (browser-testing subsection)
- **Change**: Strengthen the ref-invalidation guidance to say "re-snapshot is mandatory after any scroll-then-expand sequence, not just after scrolling" and include an example of why (refs captured before the expand may not cover newly-revealed elements).
- **Evidence**: cef-1-2 evaluator reflection describes two ref-invalidation incidents when the Post Object field was scrolled to, then expanded, and inner-textbox refs from before the expand were unusable.
- **Rationale**: Reduces friction on any future field-editor browser test. Low priority because the existing "re-snapshot after scrolling" note was sufficient to recover — the friction was noticed and corrected within the same iteration.

**Recommendation 3** (priority: low)
- **Template**: `templates/base/standard-pipeline.yaml` companion documentation (wherever the composition diagram's fixture-path discipline is captured)
- **Change**: Note explicitly that for WordPress admin-route browser tests, the fixture path is `site/web/app/themes/sage/resources/views/blocks/*.yaml`, and that the dev-harness mirror under `src/dev/configs/` is not what the admin route loads.
- **Evidence**: cef-1-2's task-creation-result explicitly records that an earlier prompt draft referenced the dev-harness path and had to be corrected during authoring when the user clarified the canonical fixture location. A future task author could make the same mistake if the distinction is not captured.
- **Rationale**: Prevents silent diff-target drift in future showcase round-trip tasks. Low priority because Phase 1 caught it during authoring, but Phase 3's audit will also exercise the showcase fixture — worth locking in the path before then.

---

## Recommendation: APPROVE

Phase 1 closes cleanly. The crash-causing asymmetry has been eliminated rather than silenced — `post_type` is a repeater of strings on both sides of the transformer, mirroring production-proven sibling patterns (`address.countries`, `link.types`) exactly. No dual-path code, no coercion, no backwards-compat fallback. The old scalar calls and the invalidated design comment are fully removed. The PHPUnit assertion was updated in place. A real browser round-trip on the WordPress-reachable showcase fixture confirmed the fix works under `reconcileValues` on the React side — the exact failure mode that unit tests cannot catch. All validation suites pass (TypeScript type-check, ESLint, 1540 Vitest tests, Vite build, 316 PHP tests). Scope containment held: `case 'taxonomy':` and `children.sections` were left untouched per the planning decisions recorded in the Assumption Validation Log.

Both prescribed lessons (`refactors-replace`, `reconciliation-awareness`) were applied genuinely, with the code evidence matching the self-reports exactly. Process observations are modest (Docker preflight friction, agent-browser ref invalidation after scroll+expand, minor rg flag confusion) and surface as low-priority template improvements, not blockers.

The two Low findings (L1 empty-array elision mirroring the sibling pattern, L2 handoff narrative framing) are informational only and do not require action before Phase 2. Phase 2 (extend showcase.yaml fixture) can proceed.
