# Review Result — ce-4-review (Phase 4): Content-type meta-config

## Recommendation

**REQUEST_CHANGES**

Phase 4's implementation (ce-4-1) is mechanically correct — PHPUnit passes 210/210, all four browser checkpoints pass in both iterations, and the two iteration-1 qualitative findings (unused `$metaConfigPath`, missing `break`) were fixed in iteration 2. The problems surface at the meta-config completeness level and in the save-path behaviour exposed by the live save during browser testing.

The detailed review report is at:
`.claude/specs/config-editor/reviews/phase-4-review.md`

## Findings summary

| Severity | Count | IDs |
|----------|-------|-----|
| Critical | 0     | —   |
| High     | 5     | H1, H2, H3, H4, H5 |
| Medium   | 4     | M1, M2, M3, M4 |
| Low      | 4     | L1, L2, L3, L4 |

### High findings

- **H1 — Content-type meta-config cannot round-trip tabbed configs (main.yaml shape).** The `tabsFields` and `tabFields` nested repeaters lack `triggersPreviewRefresh`, type-gated options (`selectOptions` etc.), and any nested `sectionsOptions`-style field for a `sections` type inside a tab. Editing `main.yaml` through the editor would silently drop `triggersPreviewRefresh: true` on `bg_color`, wipe its options list, and lose the `sections: [hero, tabs_container, …]` array entirely. The browser test didn't catch this because the evaluator reverted the live-save damage before commit.
- **H2 — Browser tests mutate production theme config.** The ce-4-1 browser test saved through the editor against `site/web/app/themes/sage/config/post-types/main.yaml` (live theme data). The mutation was reverted pre-commit, but future tests must use a fixture directory, not live data.
- **H3 — `Yaml::dump` inline depth too shallow.** `ConfigFileManager::writeFile()` and `duplicateFile()` use `Yaml::dump($data, 4, 2)`. Real content-type configs nest 5+ levels deep (`fields[0].fields[0].fields[0].options.options`), so the dumper collapses those depths to flow style (`{key: val}`), producing JSON-ish, hard-to-diff output. Bump to 10 (or `PHP_INT_MAX`) and add a round-trip test.
- **H4 — Switch field bool values coerced to strings on save.** Live save mutated `preview: true` → `preview: 'true'`. Consistent with the ce-3-1 storage contract but means round-tripping silently changes source types. Needs an explicit cast at the save/load boundary — likely Phase 5 territory but should be scheduled.
- **H5 — Sequence items dumped in expanded (non-compact) form.** Symfony dumper produces `-\n  label: …` instead of the hand-written convention `- label: …`. No built-in toggle — requires post-processing, a different library, or accepting the verbose form via a one-time sweep of existing configs. Option 1 (regex post-process) is the pragmatic near-term fix.

### Medium findings

- **M1 — `injectSectionOptions()` assumes `fields` is always the first top-level repeater.** Non-recursive walk that will not extend to nested `sectionsOptions` fields once H1's fix lands. Rewrite as a recursive walk.
- **M2 — 4 of 5 PHP tests use substring assertions where structural JSON walks are available.** Refactor to match the pattern in `test_section_handles_are_transformed_into_label_value_option_pairs`.
- **M3 — Hidden I/O on render path.** `injectSectionOptions()` calls `listSections()` which walks the filesystem; document in a docblock and optionally memoize.
- **M4 — No test pins the `listSections()` shape contract at the injection boundary.**

### Low findings

- **L1** — `injectSectionOptions()` doesn't skip sections with empty handle/label.
- **L2** — `content-type.yaml` lacks a top-level description comment.
- **L3** — Meta-config exposes `type: textarea` but omits its type-gated options (inconsistent with `section.yaml`).
- **L4** — `previewDebounce` has no description / units hint beyond the label suffix.

## Validation results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript changes |
| Lint | N/A | No TypeScript changes |
| Tests (JS) | N/A | No TypeScript changes |
| Build | N/A | No TypeScript changes |
| PHP tests | PASS | 210 tests, 557 assertions (locally, `make test`) |
| Browser | PASS | 4 checkpoints, both iterations (from evaluator-result-1/2) |

## Process observations

- Both generator iterations produced clean, minimal changes with correct lesson application (`premature-abstraction`, `fix-all-errors`, `review-fix-all-scope`).
- Evaluator iteration 1 caught two low-severity issues that were fixed in a single iteration-2 pass — an ideal tight feedback loop.
- Evaluator did not flag the bool-coercion, inline-depth, or sequence-layout artefacts from the live save — they were treated as out-of-scope side effects rather than findings. User brought them into scope for this review explicitly. This is a mild violation of `out-of-scope-validation` in spirit: unexpected file-mutation side effects should be diffed and flagged, not silently reverted.
- ce-4-1's task index entry shows `lessons: [acceptance-criteria]` but the handoff docs list `[fix-all-errors, review-fix-all-scope]`. Minor index drift, not blocking.
- Recurring frictions worth noting for template evolution:
  - WordPress admin page slug discovery (seen across phases — would benefit from `wordpress.admin-pages` in commands.json)
  - React-controlled combobox ref instability under agent-browser (worked around via eval)
  - `grep -E` alias conflict with `rg` aliasing (still hitting despite MEMORY.md note)

## Template evolution candidates

- `generator/general.md` when applied to meta-config authoring: add a **round-trip verification checklist** step — for each real-world config in scope, enumerate every field+option combination and confirm each is reachable in the meta-config. Would have caught H1.
- `generator/general.md` save-path reminder: add a **fixture isolation** reminder — browser tests that save must use fixtures, not live data. Would have caught H2 before it happened.
- `evaluator/prompt.md`: add a **round-trip validation gate** for save-path tasks (load → edit → save → re-load → diff original) and explicit save-path checks (bool coercion, inline depth, sequence layout) when the task touches `ConfigFileManager::writeFile()` or `Yaml::dump()`.
- `evaluator/prompt.md`: add an **unexpected-file-mutation** check — if any file outside the task's stated scope is mutated during testing, diff it and flag the changes as findings.

## Files referenced in this review

- `/data/projects/wp-component-editor/.claude/specs/config-editor/reviews/phase-4-review.md` (full report)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/meta/section.yaml`
- `/data/projects/wp-component-editor/site/web/app/themes/sage/config/post-types/main.yaml`
- `/data/projects/wp-component-editor/site/web/app/themes/sage/config/post-types/post.yaml`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-4-1/handoffs/` (generator-result-1/2, evaluator-result-1/2, documentation-result-1, process-reflection-*)
- `/data/projects/wp-component-editor/.claude/specs/config-editor/progress/session-009.md`
