# Review: cef-1-review (Phase 1)

You are reviewing Phase 1 of the `config-editor-fixes` spec. The spec path is `.claude/specs/config-editor-fixes`. Phase 1 title: "Fix save crash on showcase.yaml". Phase 1 contains two implementation tasks (`cef-1-1` and `cef-1-2`) plus this review task.

This prompt adapts [.claude/templates/review/phase-review.md](.claude/templates/review/phase-review.md). The template's context-loading procedure, analysis dimensions, severity categories, lesson-alignment verification, template-evolution analysis, and output format all apply verbatim. The section below injects Phase 1-specific focus areas that go beyond generic review hygiene.

## Phase 1 Focus Areas

Phase 1 is the reality-test gate for the transformer/YAML contract. The fix changed how `post_type` is modelled: from a single string on both sides to an array of strings on disk and `{_id, value}` objects in the editor. Phase 1 closes cleanly only if the fix is a real fix — the crash is gone because the contract is honest, not because a cast was silenced.

When applying the review template's analysis dimensions, prioritise these checks:

**Root-cause discipline.** Read the diff of [ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) `case 'post-object':` in both `buildTypeOptionsForConfig` and `unflattenTypeOptionsToEditor`. The correct shape is a direct mirror of the `link.types` pattern (save lines 897-908 region) or `address.countries` pattern (load lines 911-920 region) — both are production-proven for this exact data shape. An invented variant, a defensive `is_array` branch that accepts both old and new shapes, a coercion that silences the original cast without changing the contract, or a branch that tries to preserve backwards compatibility are all signs the root cause was dodged rather than fixed. Flag any of these as High severity — they reintroduce the same ambiguity the spec set out to remove.

**Refactors-replace verification.** The `setStringOpt($opts, 'post_type', ...)` call in the save arm and `setEditorOpt($values, 'post_type', ...)` call in the load arm must be completely gone. A commented-out version, a "just in case" fallback, or a dual-path conditional is a Medium finding — the `refactors-replace` lesson was prescribed to cef-1-2, and the evidence of application is in the diff, not the self-report. Read the handoff's "Lessons applied" narrative and cross-check against the diff.

**Reconciliation-awareness reality test.** The `reconciliation-awareness` lesson's value is only visible when real data flows PHP → JSON → React → PHP. Read cef-1-2's evaluator result and the browser-test screenshots in `cef-1-2/handoffs/screenshots/`. The save scenario must include a checkpoint that reloads the editor after save and confirms the `relatedPost` field's repeater mounts with its two entries (`posts`, `pages`) intact — not empty, not error'd, not a single concatenated string. A render-only test that only verifies the save button clicked and the notice appeared is insufficient for this task; flag it as a Medium finding and recommend re-running the scenario with the reload step.

**Scope containment.** The task brief for cef-1-2 explicitly excluded the `taxonomy` arm (the planning assumption that `taxonomy` crashed the same way was invalidated during /create-plan — see the spec's Assumption Validation Log row A1) and excluded the `children.sections` bug (deferred to Phase 4 as part of a coordinated drift sweep). Grep the diff for edits to `case 'taxonomy':` or the `children`-related code paths. Any scope expansion is a Medium finding — not because the fixes were wrong, but because they pre-empted Phase 3's audit and Phase 4's scope.

**Test update in-place.** `test_post_object_field_round_trip` in [ConfigTransformerTest.php](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php) must have been updated in place to assert `['posts', 'pages']`. A second test added alongside the old one, or a helper-wrapped both-shapes matcher, is a Low-to-Medium finding — the contract is single-shape.

**Assumption log integrity.** The spec's Assumption Validation Log at [spec.md](.claude/specs/config-editor-fixes/spec.md) marks rows A1 (taxonomy crash symmetry) and A6 (post_type scalar modelling) as Invalidated with a 2026-04-15 date — that happened during planning. No further assumption-log updates are expected from Phase 1 execution, so the rows should still read as they did at plan close. If A1 or A6 has drifted (e.g., a row marked "Pending" after execution), flag it; if any new learning during execution invalidated an additional row (e.g., a second crash surfaced that reframes A2), the log should reflect that. A stale or drifted log is a Medium finding per the template's assumption-validation-log check.

**Diagram evaluation.** cef-1-2's `diagrams` array includes `architecture/crud-operations.md`. Check whether the documentation step updated the diagram or flagged it `outdated`. If neither happened and the diagram depicts per-field-type shape transformations, flag as a Medium finding — silent diagram drift is the failure mode the `diagrams-during-planning` lesson exists to prevent.

## Fixture path confirmation

The WordPress-reachable showcase fixture is [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) — this is what the admin config editor loads and saves via `admin.php?page=wce-config-edit&type=section&path=showcase.yaml`. A dev-harness mirror under `src/dev/configs/showcase.yaml` also exists but is not what Phase 1's browser round-trip exercises.

Read cef-1-2's evaluator result and verify:

- The byte-level diff was taken against the theme-level showcase fixture, not the dev-harness mirror. If the diff targeted `src/dev/configs/showcase.yaml`, Phase 1 did not actually reality-test the fix — flag as a High finding.
- The browser scenario navigated to the `&path=showcase.yaml` admin route and the editor mounted showing the `relatedPost` field's repeater with `posts` and `pages` entries. If the scenario skipped the save-reload cycle or exercised a different fixture that does not contain the `post_type` array case, that is a High finding — Phase 1's exit criterion requires a real save round-trip on the crashing case.

## Context loading sequence

Follow the template's context-loading procedure in order:

1. Read [.claude/specs/config-editor-fixes/tasks/index.yaml](.claude/specs/config-editor-fixes/tasks/index.yaml). Identify `cef-1-1`, `cef-1-2`, and this review task. Note their statuses, complexity, deviations, lessons fields.
2. Read [.claude/specs/config-editor-fixes/progress/index.yaml](.claude/specs/config-editor-fixes/progress/index.yaml), filter sessions for `cef-1-1` and `cef-1-2`, read each matching `session-{NNN}.md` file in full.
3. For each task, read `.claude/specs/config-editor-fixes/tasks/{task-id}/handoffs/task-creation-result.md` (authoring intent), plus all generator / evaluator / documentation handoffs and any `process-reflection-*.md` files.
4. Glob for prior phase-1 review or re-review files under `.claude/specs/config-editor-fixes/reviews/`. If one exists, this is a re-review — scope the diff to remediation commits only per the template's re-review guidance.
5. Run `git log --oneline` to find commit boundaries. Run `git diff <phase-1-start-commit>..HEAD -- site/ src/` to see the phase's changes.
6. Read [.claude/lessons/index.yaml](.claude/lessons/index.yaml), then read detail files for prescribed lessons (`refactors-replace.md`, `reconciliation-awareness.md`).
7. Read [.claude/config/commands.json](.claude/config/commands.json) for validation commands.

## Validation run

Per the template's Running Validation section, run the full check suite even though Phase 1's own `validations` arrays are scoped:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && npm run build
cd /data/projects/wp-component-editor && make test
```

Record each in the Validation Results table. Phase 1 does not modify TypeScript, so the front-end checks should pass trivially — a failure there is a regression worth noting.

## Output

Save the report to `.claude/specs/config-editor-fixes/reviews/phase-1-review.md`. If a prior review exists, save to `reviews/phase-1-re-review.md` and preserve the original. Follow the template's output structure: Summary, Changes Overview, Validation Results, What's Good, Section 1 (Code Findings — Critical/High/Medium/Low + Process Observations), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations), final Recommendation (APPROVE / REQUEST_CHANGES / BLOCK).

After writing the report, write a brief process reflection to `handoffs/process-reflection-review.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on friction patterns (large-file reads, handoff navigation, git-diff scope discovery) rather than review findings.
