# Task Creation Result: cef-2-1

## Task overview

`cef-2-1` extends [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) with three additions: a `children` field carrying inline nested section objects, a `hidden` field, and at least one `triggersPreviewRefresh: true` example. It is the only implementation task in Phase 2, and its sole purpose is to give Phase 3's no-fix round-trip audit complete coverage of the patterns currently absent from the showcase. The work is purely additive YAML editing; no runtime code, schemas, or transformer paths are touched.

A late authoring-time decision narrowed the scope further: `src/dev/configs/showcase.yaml` is now considered out of scope for the entire spec. Only the WordPress-reachable theme path matters going forward (project memory: `project_dev_configs_obsolete.md`). The validations array was changed from the originally planned `lint-config-dev` to `lint-config` to match.

## Template catalogue patterns referenced

The structural backbone is `generator/general.md`, adapted heavily. Most of `general.md`'s situational guidance — round-trip-coverage checklist for meta-config tasks, grep-first cross-cutting capability discipline, build-step-before-browser-validation discipline — does not apply: this task touches no runtime code, has no cross-cutting capability concerns, and runs no browser test. What survived from `general.md` was the high-level discipline (default to action, read before writing, prefer surgical edits, keep it minimal, write a process reflection). Most of the prompt's body is task-specific guidance: which file to extend, where in the file to put the additions, what shape the inline-children block must take, and why `src/dev/configs/showcase.yaml` is explicitly forbidden.

`generator/add-field-type-yaml.md` was considered and rejected. That template exists for authoring or restructuring field-type YAMLs and embeds the SectionConfig shape checklist and category list, neither of which applies — this task extends a section fixture, not a field-type definition.

The evaluator template is `evaluator/prompt.md` adapted to a single mechanical check (`lint-config`) plus a tightly scoped qualitative review. TypeScript checks (type-check, lint, test, build), `php-test`, and the entire browser phase are stripped. The qualitative review's standard "code quality / naming / readability" lens is replaced with three concrete shape checks (children inline-sections shape, hidden minimal shape, at least one `triggersPreviewRefresh: true`) plus a hard scope-containment gate that rejects any diff outside the showcase YAML — including, explicitly, any modification to `src/dev/configs/showcase.yaml`.

The documentation template is `documentation/standard.md` because no deviation is anticipated for a tightly-bounded YAML extension. The `Lessons Applied` section is omitted because the task's prescribed lessons array is empty.

## Validations rationale

The validations array is `[lint-config]`. This maps to `npm run lint:config` per [.claude/config/commands.json](.claude/config/commands.json), confirmed present. `lint-config` runs the linter against the theme blocks directory (`site/web/app/themes/sage/resources/views/blocks`) plus post-types — exactly the directory hosting the file being edited. The originally planned `lint-config-dev` was rejected because it lints `src/dev/configs/`, which is now out of scope for the entire spec; running it would prove nothing about the actual edit.

No other validation applies. `type-check` / `lint` / `test` / `build` cover TypeScript, which is not touched. `php-test` covers PHP, which is not touched. `browser` is deferred to Phase 3, where the round-trip audit owns the WordPress save-path verification.

## Prompt design choices

The generator prompt is optimised for two things: producing the three additions in a single clean append, and making the out-of-scope boundary around `src/dev/configs/showcase.yaml` impossible to misread. The prompt mentions the dev path twice — once in the explicit "you are NOT editing" list and once in the boundaries section — because the plan and historical task material reference both paths, and a generator scanning context might default to extending both. The evaluator's diff-scope hard gate is the backstop if the prompt fails to land that boundary.

The prompt cites [content-22.yaml](site/web/app/themes/sage/resources/views/blocks/content-22.yaml) by path as the canonical inline-children shape to mirror, but explicitly tells the generator to invent its own labels/handles rather than copy verbatim. This avoids the showcase becoming "another content-22" and surfaces whether the generator actually understands the shape rather than just copy-pasting.

The schema reference at `component.schema.json` lines 3700–3754 (hidden) and 712–812 (children) is given as a fallback for shape edge cases. The prompt does not embed schema excerpts inline because the file is already in the working tree; duplicating shape definitions invites drift.

No static context files are written under `generator/`. All referenced material lives in the working tree.

## Concerns and risks

The dominant risk is the dev-mirror trap: a generator with broad situational awareness may notice that `src/dev/configs/showcase.yaml` exists and decide to "keep them in sync" as an unsolicited improvement. The prompt boxes this with two explicit prohibitions and a sentence-long rationale; the evaluator backs it with a hard scope-containment gate. Iteration cost if the trap is hit: small (the generator reverts the dev edit and re-runs).

A second risk is over-elaboration of the `children` example. A generator inclined toward thoroughness may add five inline sections with eight nested fields each, bloating the showcase and making Phase 3's diff audit harder to read. The prompt explicitly suggests "two or three inner fields per section is plenty" and "domain-coherent" rather than maximal. The evaluator does not enforce a size cap; this is a judgement call.

A third risk is `triggersPreviewRefresh` placement. The plan suggests it can land on a new or existing field. The prompt allows both but does not pin it, which means the diff may include modifications outside the new banner block. The evaluator's diff-scope gate confirms only the showcase file changed; it does not constrain placement within that file. If the generator picks a placement that confuses Phase 3's audit, that is a Phase 3 problem and the simplest remediation (move the marker) is one Edit.

No predecessor deviations affect this task. cef-1-2 mirrored `address.countries` rather than `link.types`, but both are equivalent for the post_type round-trip; the showcase entry at lines 573–580 is unaffected. cef-1-review approved without code-level remediation.
