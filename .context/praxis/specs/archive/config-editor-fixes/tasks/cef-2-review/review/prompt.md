# Review: cef-2-review (Phase 2)

You are reviewing Phase 2 of the `config-editor-fixes` spec. The spec path is `.claude/specs/config-editor-fixes`. Phase 2 title: "Extend showcase.yaml fixture". Phase 2 contains a single implementation task (`cef-2-1`) plus this review task.

This prompt adapts [.claude/templates/review/phase-review.md](.claude/templates/review/phase-review.md). The template's context-loading procedure, analysis dimensions, severity categories, lesson-alignment verification, template-evolution analysis, and output format all apply verbatim. The section below injects Phase 2-specific focus areas that go beyond generic review hygiene.

## Phase 2 Focus Areas

Phase 2 is a fixture extension. Its purpose is narrow: stage the inputs Phase 3's no-fix round-trip audit needs. Three additions to `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — a `children` field with inline nested sections, a `hidden` field, and at least one `triggersPreviewRefresh: true` example. There is no transformer change, no field-type YAML change, no React change. Phase 2 closes cleanly only if those three things landed in shape and nothing else moved.

When applying the review template's analysis dimensions, prioritise these checks:

**Fixture-path discipline (HIGH-priority gate).** The dev-harness mirror at `src/dev/configs/showcase.yaml` is **out of scope for this entire spec going forward**. Confirm via `git status` and `git log --oneline -- src/dev/configs/showcase.yaml` that this file is byte-identical to its HEAD-at-Phase-2-start state. Any modification to it is a High finding — not because the change would be technically broken, but because it violates a project-wide convention captured during Phase 2 planning (only the WordPress-reachable theme path matters; the dev mirror is dead code in this context). The generator prompt explicitly forbids touching it; the evaluator prompt has a hard scope-containment gate. If this slipped through both, that itself is a process finding worth recording. If any commits appear in the log for `src/dev/configs/showcase.yaml` after Phase 2 started — even if the file's current content happens to match HEAD because a later commit reverted the change — flag this as a High finding: an edit-then-revert sequence is still a boundary violation and points at a prompt/evaluator gap that future phases will inherit.

**Inline-children shape correctness.** Read the new `children` field block in `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. Its `sections:` value MUST be an array of full inline section objects — each entry having `label`, `handle`, `category`, and `fields`. If `sections:` contains bare strings (handle references), that is a High finding — the entire premise of cef-2-1 is to give Phase 3 a children example with inline section preservation to audit. The cross-reference for the correct shape is the `meta_tags` field in [site/web/app/themes/sage/resources/views/blocks/content-22.yaml](site/web/app/themes/sage/resources/views/blocks/content-22.yaml). The schema definition lives at [component.schema.json](site/web/app/plugins/wp-component-editor/schemas/component.schema.json) lines 712–812.

**Hidden-field minimal shape.** The new `hidden` field must conform to [component.schema.json](site/web/app/plugins/wp-component-editor/schemas/component.schema.json) lines 3700–3754. Required keys are `label`, `handle`, `type: hidden`. Optional keys per the schema are `description`, `showWhen`, `triggersPreviewRefresh`, `validation`. An input-style key the schema does not allow (`placeholder`, `options.min`, etc.) is a Medium finding — the `lint-config` validation should have caught it, so its presence indicates either the lint did not run or the schema/lint paths diverged.

**At least one `triggersPreviewRefresh: true`.** Run `rg -n 'triggersPreviewRefresh: true' site/web/app/themes/sage/resources/views/blocks/showcase.yaml` from the project root and confirm at least one match. Zero is a High finding. Where it lives (on a new field versus an existing one) is a judgement call — record where the generator placed it and whether the placement reads naturally. The placement is not a finding unless the generator added it to a field type whose schema does not allow `triggersPreviewRefresh` (which would also have failed lint).

**Scope containment.** Run `git diff --stat` and confirm exactly one file changed: `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. Any other path in the diff is a Medium-to-High finding depending on what landed:
- `src/dev/configs/showcase.yaml` — High (project-wide scope violation, see Fixture-path discipline above)
- A field-type YAML under `site/web/app/plugins/wp-component-editor/configs/field-types/` — High (Phase 2 explicitly does not modify field-type definitions; that is Phase 5's scope)
- `ConfigTransformer.php` or any other PHP — High (Phase 2 is fixture-only; transformer touches belong to Phase 4)
- `src/components/` or `src/dev/configs/` (other than the dev mirror) — High (no React work in Phase 2)
- A test file — Medium (no test work was scoped; if a test was added, evaluate whether it was a useful addition or scope creep)

**Validation alignment with the project decision.** Confirm the evaluator ran `lint-config` (per [.claude/config/commands.json](.claude/config/commands.json) → `validation.lint-config`), not `lint-config-dev`. The task's validations array was changed from the originally-planned `lint-config-dev` to `lint-config` during authoring, in line with the new project memory marking the dev mirror as out-of-scope. If the evaluator ran `lint-config-dev` instead — for example, because the orchestrator passed an outdated validations array — that is a process finding (Low–Medium) worth recording so future tasks honour the change.

**Phase 3 readiness check.** Phase 2's deliverable enables Phase 3. Read the spec's Phase 3 description in [spec.md](.claude/specs/config-editor-fixes/spec.md) and confirm the showcase now contains every pattern Phase 3 needs to audit: post_type array (already present from Phase 1, unchanged), children with inline sections (new), hidden (new), triggersPreviewRefresh (new). If anything Phase 3 plans to audit is still missing, flag it as a Medium finding — Phase 3 will surface the gap anyway, but catching it now saves a round trip.

## Lesson-alignment check

cef-2-1 has an empty `lessons` array. The `Lessons Applied` section in cef-2-1's session and generator handoff should therefore be either absent or explicitly empty. If the generator self-reported applying lessons that were not prescribed, that is a Low finding (over-claim). If the documentation step invented a `Lessons Applied` section, that is also a Low finding (template misuse).

Phase 2 may surface candidate new lessons worth proposing. Two plausible candidates:

- **Out-of-scope-mirror trap**: When two fixtures (live + dev-harness mirror) share a name, generators may default to mirroring edits. Capture whether such a trap was hit and how the prompt-and-evaluator combination caught it.
- **Validation-array drift after policy change**: When a project-wide policy change deprecates a fixture, every task whose validations reference the dead path needs updating. Worth a lesson if the situation will recur (e.g., when the dev harness is fully removed in a later cleanup).

Use Section 2 of the template's output to record any such proposals.

## Context loading sequence

Follow the template's context-loading procedure in order:

1. Read [.claude/specs/config-editor-fixes/tasks/index.yaml](.claude/specs/config-editor-fixes/tasks/index.yaml). Identify `cef-2-1` and this review task. Note their statuses, complexity, dependencies, validations, lessons, deviations.
2. Read [.claude/specs/config-editor-fixes/progress/index.yaml](.claude/specs/config-editor-fixes/progress/index.yaml), filter sessions for `cef-2-1`, read each matching `session-{NNN}.md` file in full.
3. Read `.claude/specs/config-editor-fixes/tasks/cef-2-1/handoffs/task-creation-result.md` (authoring intent), plus the generator, evaluator, and documentation handoffs and any `process-reflection-*.md` files.
4. Glob for prior phase-2 review or re-review files under `.claude/specs/config-editor-fixes/reviews/`. If one exists, this is a re-review — scope the diff to remediation commits only per the template's re-review guidance.
5. Run `git log --oneline -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml` and `git log --oneline -- src/dev/configs/showcase.yaml` to confirm exactly what changed and on which path.
6. Run `git diff <phase-2-start-commit>..HEAD -- site/ src/` to see the phase's changes scoped to source/fixture trees.
7. Read [.claude/lessons/index.yaml](.claude/lessons/index.yaml). No lessons were prescribed for cef-2-1, so no detail-file reads are required for the lesson-alignment dimension — but skim the index for candidate lessons that could be relevant if the review surfaces them.
8. Read [.claude/config/commands.json](.claude/config/commands.json) for validation commands, in particular `validation.lint-config` and `validation.lint-config-dev` to verify which one ran.

## Validation run

Per the template's Running Validation section, run the full check suite even though Phase 2's own `validations` array is `[lint-config]`:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && npm run build
cd /data/projects/wp-component-editor && npm run lint:config
cd /data/projects/wp-component-editor && make test
```

Record each in the Validation Results table. Phase 2 does not modify TypeScript or PHP, so the JS/PHP suites should pass trivially — a failure there is a regression worth noting. The `lint:config` (theme blocks) check is the one Phase 2 directly exercised; it must pass.

## Diagram evaluation

cef-2-1's `diagrams` array is empty. There is no diagram to evaluate. Confirm no diagrams were silently created or modified by the documentation step (skim `git diff -- .claude/diagrams/`).

## Output

Save the report to `.claude/specs/config-editor-fixes/reviews/phase-2-review.md`. If a prior review exists, save to `reviews/phase-2-re-review.md` and preserve the original. Follow the template's output structure: Summary, Changes Overview, Validation Results, What's Good, Section 1 (Code Findings — Critical/High/Medium/Low + Process Observations), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations), final Recommendation (APPROVE / REQUEST_CHANGES / BLOCK).

After writing the report, write a brief process reflection to `handoffs/process-reflection-review.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on friction patterns (handoff navigation, git-diff scope discovery, schema cross-referencing) rather than review findings.
